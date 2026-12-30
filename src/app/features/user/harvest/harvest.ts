import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { of } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { beehiveLabel, beehiveTag } from '../../../core/models/beehive.model';
import {
  Harvest,
  HARVEST_TYPES,
  HARVEST_UNITS,
  HarvestType,
  HarvestUnit,
} from '../../../core/models/harvest.model';
import { HarvestService } from '../../../core/services/harvest.service';
import { ExportService } from '../../../core/services/export.service';
import { ApiariesActions } from '../../../store/apiaries/apiaries.actions';
import { selectAllApiaries, selectApiariesLoaded } from '../../../store/apiaries/apiaries.selectors';
import { BeehivesActions } from '../../../store/beehives/beehives.actions';
import { selectAllBeehives, selectBeehivesLoaded } from '../../../store/beehives/beehives.selectors';
import { onDeepLink } from '../../../core/onboarding/deep-link';
import { HarvestActions } from '../../../store/harvest/harvest.actions';
import { selectAllHarvest, selectHarvestLoaded, selectHarvestLoading } from '../../../store/harvest/harvest.selectors';
import { DataTableComponent, ColumnDef } from '../../../shared/components/ui/data-table/data-table';
import { ToastService } from '../../../shared/components/ui/toast/toast.service';
import { ModalService } from '../../../core/modal/modal.service';
import { CardComponent } from '../../../shared/components/ui/card/card';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state';
import { FilterBarComponent } from '../../../shared/components/ui/filter-bar/filter-bar';
import { ExportMenuComponent, exportFormat, exportScope } from '../../../shared/components/ui/export-menu/export-menu';
import { FormModalComponent } from '../../../shared/components/ui/modal/form-modal/form-modal';
import { syncValidators } from '../../../shared/components/ui/form/validators.config';

@Component({
  selector: 'app-harvest',
  standalone: true,
  imports: [DataTableComponent, CardComponent, EmptyStateComponent, FilterBarComponent, ExportMenuComponent, DatePipe, RouterLink],
  templateUrl: './harvest.html',
})
export class HarvestComponent implements OnInit {
  private store = inject(Store);
  private harvestService = inject(HarvestService);
  private exportService = inject(ExportService);
  private toast = inject(ToastService);
  private modal = inject(ModalService);
  private router = inject(Router);

  readonly columns: ColumnDef[] = [
    { key: 'beehiveId', label: 'Beehive', width: '26%' },
    { key: 'date', label: 'Date' },
    { key: 'honey_type', label: 'Type' },
    { key: 'honey_description', label: 'Variety' },
    { key: 'food_quantity', label: 'Quantity' },
  ];

  apiaries = this.store.selectSignal(selectAllApiaries);
  private allBeehives = this.store.selectSignal(selectAllBeehives);
  private allHarvest = this.store.selectSignal(selectAllHarvest);
  loading = this.store.selectSignal(selectHarvestLoading);
  private loaded = this.store.selectSignal(selectHarvestLoaded);
  private apiariesLoaded = this.store.selectSignal(selectApiariesLoaded);

  /**
   * No record at all (a filter that matches none keeps the table's line):
   * 'none' invites the first; 'no-apiary' sends to Apiaries, since a record
   * belongs to an apiary. Null while loading, or when there are records.
   */
  readonly emptyState = computed<'none' | 'no-apiary' | null>(() => {
    if (!this.loaded() || this.allHarvest().length > 0 || !this.apiariesLoaded()) return null;
    return this.apiaries().length === 0 ? 'no-apiary' : 'none';
  });

  beehives = computed(() =>
    this.allBeehives().filter(b => b.apiaryId === this.selectedApiaryId())
  );

  harvest = computed(() => {
    const all = this.allHarvest();
    const beehiveId = this.selectedBeehiveId();
    const apiaryId = this.selectedApiaryId();

    if (beehiveId !== 0) return all.filter(r => r.beehiveId === beehiveId);
    if (apiaryId !== 0) {
      const ids = new Set(this.allBeehives().filter(b => b.apiaryId === apiaryId).map(b => b.id));
      return all.filter(r => ids.has(r.beehiveId));
    }
    return all;
  });

  selectedApiaryId = signal<number>(0);
  selectedBeehiveId = signal<number>(0);

  /** What the export will hold, before the click. */
  exportNote = computed(() =>
    exportScope(this.apiaries(), this.allBeehives(), this.selectedApiaryId(), this.selectedBeehiveId(), this.harvest().length)
  );

  private beehivesLoaded = this.store.selectSignal(selectBeehivesLoaded);

  /** `?add=1`: the Add Harvest Record dialog, once its apiary and beehive selects have their options. */
  private readonly addLink = onDeepLink(['add'], () => this.apiariesLoaded() && this.beehivesLoaded(), () => this.startAdd());

  goTo(path: string): void {
    this.router.navigate([path]);
  }

  ngOnInit(): void {
    this.store.dispatch(ApiariesActions.load());
    this.store.dispatch(BeehivesActions.load());
    this.store.dispatch(HarvestActions.load());
  }

  // ── Filter handlers ──────────────────────────────────────

  onApiaryChange(apiaryId: number): void {
    this.selectedApiaryId.set(apiaryId);
    this.selectedBeehiveId.set(0);
  }

  onBeehiveChange(beehiveId: number): void {
    this.selectedBeehiveId.set(beehiveId);
  }

  // ── Export ───────────────────────────────────────────────

  export(format: string): void {
    this.exportService.downloadTable('harvest', exportFormat(format), {
      apiaryId: this.selectedApiaryId(),
      beehiveId: this.selectedBeehiveId(),
    }).subscribe({
      next: () => this.toast.success(`Harvest records downloaded as ${format}.`, { title: 'Export ready' }),
      error: () => {},
    });
  }

  // ── Add ──────────────────────────────────────────────────

  async startAdd(): Promise<void> {
    const apiaries = this.apiaries();
    const allBeehives = this.allBeehives();

    const value = await this.modal.open<{
      apiary_id: number;
      beehive_id: number | null;
      date: string;
      honey_type: HarvestType;
      honey_description?: string;
      food_quantity: number;
      unit: HarvestUnit;
    }>(FormModalComponent, {
      type: 'center',
      width: '640px',
      data: {
        title: 'Add Harvest Record',
        // What the Beehive select decides (the API shares an apiary's total equally between its hives).
        subtitle: 'Choose a beehive and the quantity is recorded for that hive alone. With all beehives it is shared equally between the hives of the apiary.',
        fields: [
          {
            name: 'apiary_id',
            type: 'select',
            label: 'Apiary',
            size: 'half',
            value: this.selectedApiaryId() || null,
            syncValidators: [syncValidators.required()],
            options: of(apiaries.map(a => ({ displayValue: a.name, returnValue: a.id }))),
          },
          {
            name: 'beehive_id',
            type: 'select',
            label: 'Beehive',
            size: 'half',
            value: this.selectedBeehiveId() || null,
            cascadeFrom: 'apiary_id',
            options: (apiaryId: unknown) => of([
              { displayValue: '— All beehives —', returnValue: null },
              ...allBeehives
                .filter(b => b.apiaryId === apiaryId)
                .map(b => ({ displayValue: beehiveLabel(b), returnValue: b.id })),
            ]),
          },
          {
            name: 'date',
            type: 'date',
            label: 'Date',
            size: 'half',
            value: new Date().toISOString().split('T')[0],
            syncValidators: [syncValidators.required()],
          },
          {
            name: 'honey_type',
            type: 'select',
            label: 'Type',
            size: 'half',
            value: 'honey',
            syncValidators: [syncValidators.required()],
            options: of(HARVEST_TYPES.map(ht => ({ displayValue: ht.label, returnValue: ht.value }))),
          },
          {
            name: 'honey_description',
            type: 'text',
            label: 'Honey variety',
            placeholder: 'e.g. Thyme, wildflower',
            // Only honey has a variety: the field is not on the page for the other products.
            conditions: { visible: [{ triggerField: 'honey_type', triggerValue: 'honey', targetFields: ['honey_description'], action: 'show' }] },
            size: 'full',
            value: '',
          },
          {
            name: 'food_quantity',
            type: 'number',
            label: 'Total Quantity',
            size: 'half',
            value: null,
            syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9_999_999 })],
          },
          {
            name: 'unit',
            type: 'select',
            label: 'Unit',
            size: 'half',
            value: 'kg',
            syncValidators: [syncValidators.required()],
            options: of(HARVEST_UNITS.map(u => ({ displayValue: u.label, returnValue: u.value }))),
          },
        ],
      },
    });

    if (!value) return;

    const beehiveId = value.beehive_id ? Number(value.beehive_id) : null;

    if (beehiveId) {
      const duplicate = this.allHarvest().some(
        h => h.beehiveId === beehiveId && h.date === value.date
      );
      if (duplicate) {
        const hive = allBeehives.find(b => b.id === beehiveId);
        this.toast.warning(`A record for ${value.date} on ${hive ? beehiveLabel(hive) : 'this beehive'} already exists.`);
        return;
      }
    }

    const payload: { date: string; honey_type: HarvestType; honey_description: string; food_quantity: number; unit: HarvestUnit; beehive_id?: number; apiary_id?: number } = {
      date: value.date,
      honey_type: value.honey_type,
      honey_description: value.honey_type === 'honey' ? (value.honey_description ?? '') : '',
      food_quantity: Number(value.food_quantity),
      unit: value.unit,
    };
    if (beehiveId) {
      payload.beehive_id = beehiveId;
    } else {
      payload.apiary_id = Number(value.apiary_id);
    }

    this.harvestService.createHarvest(payload).subscribe({
      next: res => {
        if (res.success) {
          this.store.dispatch(HarvestActions.reload());
          this.toast.success('Record created successfully.');
        } else {
          this.toast.error('Something went wrong. Please try again.');
        }
      },
      error: () => {},
    });
  }

  // ── Edit ─────────────────────────────────────────────────

  async startEdit(row: Harvest): Promise<void> {
    const value = await this.modal.open<{
      apiary_id: number;
      beehive_id: number | null;
      date: string;
      honey_type: HarvestType;
      honey_description?: string;
      food_quantity: number;
      unit: HarvestUnit;
    }>(FormModalComponent, {
      type: 'center',
      width: '640px',
      data: {
        title: 'Edit Harvest Record',
        meta: row.addedBy,
        fields: [
          {
            name: 'date',
            type: 'date',
            label: 'Date',
            size: 'half',
            value: row.date,
            syncValidators: [syncValidators.required()],
          },
          {
            name: 'honey_type',
            type: 'select',
            label: 'Type',
            size: 'half',
            value: row.honey_type,
            syncValidators: [syncValidators.required()],
            options: of(HARVEST_TYPES.map(ht => ({ displayValue: ht.label, returnValue: ht.value }))),
          },
          {
            name: 'honey_description',
            type: 'text',
            label: 'Honey variety',
            placeholder: 'e.g. Thyme, wildflower',
            // Only honey has a variety: the field is not on the page for the other products.
            conditions: { visible: [{ triggerField: 'honey_type', triggerValue: 'honey', targetFields: ['honey_description'], action: 'show' }] },
            size: 'full',
            value: row.honey_description,
          },
          {
            name: 'food_quantity',
            type: 'number',
            label: 'Total Quantity',
            size: 'half',
            value: row.food_quantity,
            syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9_999_999 })],
          },
          {
            name: 'unit',
            type: 'select',
            label: 'Unit',
            size: 'half',
            value: row.unit,
            syncValidators: [syncValidators.required()],
            options: of(HARVEST_UNITS.map(u => ({ displayValue: u.label, returnValue: u.value }))),
          },
        ],
      },
    });
    if (!value) return;

    this.harvestService.updateHarvest(row.id, {
      date: value.date,
      honey_type: value.honey_type,
      honey_description: value.honey_type === 'honey' ? (value.honey_description ?? '') : '',
      food_quantity: Number(value.food_quantity),
      unit: value.unit,
    }).subscribe({
      next: res => {
        if (res.success) {
          this.store.dispatch(HarvestActions.reload());
          this.toast.success('Record updated successfully.');
        } else {
          this.toast.error('Something went wrong. Please try again.');
        }
      },
      error: () => {},
    });
  }

  // ── Delete ───────────────────────────────────────────────

  async deleteRow(row: Harvest): Promise<void> {
    const hive = this.allBeehives().find(b => b.id === row.beehiveId);
    const confirmed = await this.modal.confirm({
      title: 'Delete Record',
      message: `Delete harvest record for ${hive ? beehiveLabel(hive) : 'this beehive'} on ${row.date}?`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    this.harvestService.deleteHarvest(row.id).subscribe({
      next: res => {
        if (res.success) {
          this.store.dispatch(HarvestActions.reload());
          this.toast.success('Record deleted.');
        } else {
          this.toast.error('Something went wrong. Please try again.');
        }
      },
      error: () => {},
    });
  }

  // ── Helpers ──────────────────────────────────────────────

  getBeehiveName(beehiveId: number): string {
    const hive = this.allBeehives().find(b => b.id === beehiveId);
    return hive ? beehiveTag(hive) : '—';
  }
}
