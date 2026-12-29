import { TestBed } from '@angular/core/testing';
import { DialogRef } from '@angular/cdk/dialog';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MODAL_DATA } from '../../../../../core/modal/modal.types';
import { Beehive } from '../../../../../core/models/beehive.model';
import { MoveBeehivesModalComponent, MoveBeehivesModalData, todayLocal } from './move-beehives-modal';

const hive = (id: number): Beehive => ({ id, uuid: `u${id}`, number: id, apiaryId: 1, queen: null, lastMove: null, readOnly: false });

describe('MoveBeehivesModalComponent', () => {
  const close = vi.fn();

  function open(over: Partial<MoveBeehivesModalData> = {}): MoveBeehivesModalComponent {
    const data: MoveBeehivesModalData = {
      hive: hive(4),
      from: { id: 1, name: 'North Field' },
      hives: [hive(4), hive(5), hive(6)],
      apiaries: [{ id: 2, name: 'Hill yard' }, { id: 3, name: 'Orchard' }],
      treatments: { 5: ['Oxalic acid'] },
      ...over,
    };

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: DialogRef, useValue: { close } },
        { provide: MODAL_DATA, useValue: data },
      ],
    });

    return TestBed.createComponent(MoveBeehivesModalComponent).componentInstance;
  }

  beforeEach(() => close.mockClear());

  it('starts on the hive that was pressed, today, with no apiary chosen', () => {
    const modal = open();

    expect(modal.title()).toBe('Move Beehive 4');
    expect(modal.subtitle()).toBe('Now in North Field');
    expect(modal.submitLabel()).toBe('Move hive');
    expect(modal.movedAt()).toBe(todayLocal());
    expect(modal.target()).toBeNull();
    expect(modal.warnings()).toEqual([]);
  });

  it('chooses the apiary itself when there is only one to go to', () => {
    expect(open({ apiaries: [{ id: 2, name: 'Hill yard' }] }).target()).toBe(2);
  });

  it('takes other hives of the apiary along, and says which are being treated', () => {
    const modal = open();
    modal.toggle(5, true);
    modal.toggle(6, true);

    expect(modal.title()).toBe('Move hives');
    expect(modal.subtitle()).toBe('From North Field');
    expect(modal.submitLabel()).toBe('Move 3 hives');
    expect(modal.allChecked()).toBe(true);
    expect(modal.warnings()).toEqual(['Beehive 5 is part of Oxalic acid, with doses still to give.']);
  });

  it('closes with the apiary, the day and the hives', () => {
    const modal = open();
    modal.target.set(2);
    modal.movedAt.set('2026-12-20');
    modal.toggle(6, true);
    modal.confirm();

    expect(close).toHaveBeenCalledWith({ apiaryId: 2, movedAt: '2026-12-20', beehiveIds: [4, 6] });
  });

  it('does not close without an apiary, with no hive, or on a day that has not come', () => {
    const modal = open();
    modal.confirm();
    expect(close).not.toHaveBeenCalled();
    expect(modal.pressed()).toBe(true);

    modal.target.set(2);
    modal.toggleAll(false);
    modal.confirm();
    expect(close).not.toHaveBeenCalled();

    modal.toggle(4, true);
    modal.movedAt.set('2999-01-01');
    expect(modal.dateError()).toBe('The day cannot be after today.');
    modal.confirm();
    expect(close).not.toHaveBeenCalled();
  });
});

describe('todayLocal', () => {
  it('writes the local day, not the UTC one', () => {
    expect(todayLocal(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});
