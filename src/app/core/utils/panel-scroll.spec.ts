import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { describe, it, expect } from 'vitest';
import { scrollToTopOnNewPage } from './panel-scroll';

describe('scrollToTopOnNewPage', () => {
  it('goes to the top on another page, and stays put when only the query changes', () => {
    const events = new Subject<unknown>();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events, url: '/user/dashboard' } }] });
    const panel = { scrollTop: 400 };
    TestBed.runInInjectionContext(() => scrollToTopOnNewPage(() => new ElementRef(panel as HTMLElement)));

    events.next(new NavigationEnd(1, '/user/profile?show=data', '/user/profile?show=data'));
    expect(panel.scrollTop).toBe(0);

    panel.scrollTop = 400;
    events.next(new NavigationEnd(2, '/user/profile', '/user/profile'));
    expect(panel.scrollTop).toBe(400);
  });
});
