import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { of } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Inspection } from '../../../core/models/inspection.model';
import { beehiveLabel, beehiveTag } from '../../../core/models/beehive.model';
import { InspectionService } from '../../../core/services/inspection.service';
import { ExportService } from '../../../core/services/export.service';
import { ApiariesActions } from '../../../store/apiaries/apiaries.actions';
import { selectAllApiaries, selectApiariesLoaded } from '../../../store/apiaries/apiaries.selectors';
import { BeehivesActions } from '../../../store/beehives/beehives.actions';
import { selectAllBeehives, selectBeehivesLoaded } from '../../../store/beehives/beehives.selectors';
import { InspectionsActions } from '../../../store/inspections/inspections.actions';
import { selectAllInspections, selectInspectionsLoaded, selectInspectionsLoading } from '../../../store/inspections/inspections.selectors';
import { ColumnDef, DataTableComponent, TablePagination } from '../../../shared/components/ui/data-table/data-table';
import { ToastService } from '../../../shared/components/ui/toast/toast.service';
import { ModalService } from '../../../core/modal/modal.service';
import { CardComponent } from '../../../shared/components/ui/card/card';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state';
import { FilterBarComponent } from '../../../shared/components/ui/filter-bar/filter-bar';
import { ExportMenuComponent, exportFormat, exportScope } from '../../../shared/components/ui/export-menu/export-menu';
import { FormModalComponent } from '../../../shared/components/ui/modal/form-modal/form-modal';
import { syncValidators } from '../../../shared/components/ui/form/validators.config';
import { DynamicField } from '../../../core/models/form.model';
import { DiagnosisService } from '../../../core/services/diagnosis.service';
import { DiagnosisSummary } from '../../../core/models/diagnosis.model';
import { DiagnosisBadgeComponent } from '../../../shared/components/ui/diagnosis-badge/diagnosis-badge';
import { DiagnosisModalComponent } from '../../../shared/components/ui/modal/diagnosis-modal/diagnosis-modal';
import { onDeepLink } from '../../../core/onboarding/deep-link';

/** Shape of the inspection add/edit form value. */
interface InspectionFormValue {
  apiary_id: number;
  beehive_id: number;
  date: string;
  population: number;
  frame_space: number;
  pollen: number;
  honey: number;
  opened_brood: number;
  closed_brood: number;
  varroa: boolean;
  american_foulbrood: boolean;
  european_foulbrood: boolean;
  nosema: boolean;
  queen_exists: boolean;
  queen_cells: boolean;
  queen_year: number | null;
}

@Component({
  selector: 'app-inspections',
  standalone: true,
  imports: [DataTableComponent, CardComponent, EmptyStateComponent, FilterBarComponent, ExportMenuComponent, DatePipe, DiagnosisBadgeComponent, RouterLink],
  templateUrl: './inspections.html',
})
export class InspectionsComponent implements OnInit {
  private store = inject(Store);
  private inspectionService = inject(InspectionService);
  private diagnosisService = inject(DiagnosisService);
  private exportService = inject(ExportService);
  private toast = inject(ToastService);
  private modal = inject(ModalService);
  private router = inject(Router);

  readonly columns: ColumnDef[] = [
    // The design system's short headers ("Pop.", "Q. year"): fourteen readings
    // plus the hive have to fit one row, and the reading is the data.
    { key: 'beehiveId', label: 'Beehive' },
    { key: 'date', label: 'Date' },
    // The rules' reading of the row; the badge opens the full diagnosis.
    { key: 'diagnosis', label: 'Status' },
    { key: 'frame_space', label: 'Frames' },
    { key: 'population', label: 'Pop.' },
    { key: 'honey', label: 'Honey' },
    { key: 'varroa', label: 'Varroa' },
    { key: 'queen_exists', label: 'Queen' },
    // The tail: below 1800 px it hides (`dt__col--wide`, styles/_app-page.scss).
    // The Status badge is the rules' reading of these, and Edit has them all.
    { key: 'pollen', label: 'Pollen', className: 'dt__col--wide' },
    { key: 'opened_brood', label: 'Eggs', className: 'dt__col--wide' },
    { key: 'closed_brood', label: 'Closed', className: 'dt__col--wide' },
    { key: 'american_foulbrood', label: 'AFB', className: 'dt__col--wide' },
    { key: 'european_foulbrood', label: 'EFB', className: 'dt__col--wide' },
    { key: 'nosema', label: 'Nosema', className: 'dt__col--wide' },
    { key: 'queen_cells', label: 'Q. cells', className: 'dt__col--wide' },
    { key: 'queen_year', label: 'Q. year', className: 'dt__col--wide' },
  ];

  /** Client-side pages over the filtered list; the store holds the year. */
  page = signal(1);
  readonly perPage = 25;

  apiaries = this.store.selectSignal(selectAllApiaries);
  private allBeehives = this.store.selectSignal(selectAllBeehives);

  beehiveName(beehiveId: number): string {
    const hive = this.allBeehives().find(b => b.id === beehiveId);
    return hive ? beehiveTag(hive) : '—';
  }
  private allInspections = this.store.selectSignal(selectAllInspections);
  loading = this.store.selectSignal(selectInspectionsLoading);
  private loaded = this.store.selectSignal(selectInspectionsLoaded);
  private beehivesLoaded = this.store.selectSignal(selectBeehivesLoaded);

  /**
   * No inspection at all (a filter that matches none keeps the table's line):
   * 'none' invites the first; 'no-hive' sends to Beehives, since an inspection
   * belongs to a hive. Null while loading, or when there are records.
   */
  readonly emptyState = computed<'none' | 'no-hive' | null>(() => {
    if (!this.loaded() || this.allInspections().length > 0 || !this.beehivesLoaded()) return null;
    return this.allBeehives().length === 0 ? 'no-hive' : 'none';
  });

  beehives = computed(() =>
    this.allBeehives().filter(b => b.apiaryId === this.selectedApiaryId())
  );

  private apiariesLoaded = this.store.selectSignal(selectApiariesLoaded);

  /** `?add=1`: the Add Inspection dialog, once its two selects have their options. */
  private readonly addLink = onDeepLink(['add'], () => this.apiariesLoaded() && this.beehivesLoaded(), () => this.startAdd());

  /** `?diagnosis=latest`: the reading of the newest inspection (the list is newest first, by date). */
  private readonly diagnosisLink = onDeepLink(['diagnosis'], () => this.loaded(), () => {
    const latest = [...this.allInspections()].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0];
    if (latest) this.openDiagnosis(latest);
  });

  inspections = computed(() => {
    const all = this.allInspections();
    const beehiveId = this.selectedBeehiveId();
    const apiaryId = this.selectedApiaryId();

    if (beehiveId !== 0) return all.filter(r => r.beehiveId === beehiveId);
    if (apiaryId !== 0) {
      const ids = new Set(this.allBeehives().filter(b => b.apiaryId === apiaryId).map(b => b.id));
      return all.filter(r => ids.has(r.beehiveId));
    }
    return all;
  });

  pagedInspections = computed(() => {
    const start = (this.page() - 1) * this.perPage;
    return this.inspections().slice(start, start + this.perPage);
  });

  tablePagination = computed<TablePagination | null>(() => {
    const total = this.inspections().length;
    const totalPages = Math.ceil(total / this.perPage) || 1;
    return totalPages > 1 ? { page: Math.min(this.page(), totalPages), totalPages, total } : null;
  });

  goToPage(page: number): void {
    this.page.set(page);
  }

  selectedApiaryId = signal<number>(0);
  selectedBeehiveId = signal<number>(0);

  /**
   * The diagnosis of each inspection of the last year, by record id. Fetched
   * once, not per filter: the API's window is the same as the list's, and the
   * filter narrows client-side like the rows do. Refreshed after every
   * mutation, since the API re-reads the record on each write.
   */
  private diagnoses = signal<Map<number, DiagnosisSummary>>(new Map());

  diagnosisOf(recordId: number): DiagnosisSummary | undefined {
    return this.diagnoses().get(recordId);
  }

  /** What the export will hold, before the click. */
  exportNote = computed(() =>
    exportScope(this.apiaries(), this.allBeehives(), this.selectedApiaryId(), this.selectedBeehiveId(), this.inspections().length)
  );

  goTo(path: string): void {
    this.router.navigate([path]);
  }

  ngOnInit(): void {
    this.store.dispatch(ApiariesActions.load());
    this.store.dispatch(BeehivesActions.load());
    this.store.dispatch(InspectionsActions.load());
    this.loadDiagnoses();
  }

  private loadDiagnoses(): void {
    this.diagnosisService.getRecordSummaries().subscribe({
      next: res => this.diagnoses.set(new Map(res.data.map(d => [d.recordId, d]))),
      error: () => {},
    });
  }

  /** The full reading of one inspection, in a dialog. */
  async openDiagnosis(row: Inspection): Promise<void> {
    await this.modal.open(DiagnosisModalComponent, {
      type: 'center',
      width: '640px',
      data: { recordId: row.id, beehiveId: row.beehiveId },
    });
  }

  // ── Filter handlers ──────────────────────────────────────

  onApiaryChange(apiaryId: number): void {
    this.selectedApiaryId.set(apiaryId);
    this.selectedBeehiveId.set(0);
    this.page.set(1);
  }

  onBeehiveChange(beehiveId: number): void {
    this.selectedBeehiveId.set(beehiveId);
    this.page.set(1);
  }

  // ── Export ───────────────────────────────────────────────

  export(format: string): void {
    this.exportService.downloadTable('inspections', exportFormat(format), {
      apiaryId: this.selectedApiaryId(),
      beehiveId: this.selectedBeehiveId(),
    }).subscribe({
      next: () => this.toast.success(`Inspection records downloaded as ${format}.`, { title: 'Export ready' }),
      error: () => {},
    });
  }

  // ── Add ──────────────────────────────────────────────────

  async startAdd(): Promise<void> {
    const apiaries = this.apiaries();
    const allBeehives = this.allBeehives();

    const value = await this.modal.open<InspectionFormValue>(FormModalComponent, {
      type: 'center',
      width: '640px',
      data: {
        title: 'Add Inspection',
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
            syncValidators: [syncValidators.required()],
            cascadeFrom: 'apiary_id',
            options: (apiaryId: unknown) => of(
              allBeehives
                .filter(b => b.apiaryId === apiaryId)
                .map(b => ({ displayValue: beehiveLabel(b), returnValue: b.id })),
            ),
          },
          ...this.inspectionBaseFields(),
        ] as DynamicField[],
      },
    });

    if (!value) return;

    const beehiveId = Number(value.beehive_id);
    const duplicate = this.allInspections().some(
      i => i.beehiveId === beehiveId && i.date === value.date
    );
    if (duplicate) {
      const hive = allBeehives.find(b => b.id === beehiveId);
      this.toast.warning(`A record for ${value.date} on ${hive ? beehiveLabel(hive) : 'this beehive'} already exists.`);
      return;
    }

    this.inspectionService.createInspection(this.toPayload(value, beehiveId)).subscribe({
      next: res => {
        if (res.success) {
          this.store.dispatch(InspectionsActions.reload());
          this.loadDiagnoses();
          this.toast.success('Record created successfully.');
        } else {
          this.toast.error('Something went wrong. Please try again.');
        }
      },
      error: () => {},
    });
  }

  // ── Edit ─────────────────────────────────────────────────

  async startEdit(row: Inspection): Promise<void> {
    const value = await this.modal.open<InspectionFormValue>(FormModalComponent, {
      type: 'center',
      width: '640px',
      data: {
        title: 'Edit Inspection',
        meta: row.addedBy,
        fields: this.inspectionBaseFields(row),
      },
    });
    if (!value) return;

    const { beehive_id, ...payload } = this.toPayload(value, row.beehiveId);
    this.inspectionService.updateInspection(row.id, payload).subscribe({
      next: res => {
        if (res.success) {
          this.store.dispatch(InspectionsActions.reload());
          this.loadDiagnoses();
          this.toast.success('Record updated successfully.');
        } else {
          this.toast.error('Something went wrong. Please try again.');
        }
      },
      error: () => {},
    });
  }

  // ── Delete ───────────────────────────────────────────────

  async deleteRow(row: Inspection): Promise<void> {
    const hive = this.allBeehives().find(b => b.id === row.beehiveId);
    const confirmed = await this.modal.confirm({
      title: 'Delete Record',
      message: `Delete inspection for ${hive ? beehiveLabel(hive) : 'this beehive'} on ${row.date}?`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    this.inspectionService.deleteInspection(row.id).subscribe({
      next: res => {
        if (res.success) {
          this.store.dispatch(InspectionsActions.reload());
          this.loadDiagnoses();
          this.toast.success('Record deleted.');
        } else {
          this.toast.error('Something went wrong. Please try again.');
        }
      },
      error: () => {},
    });
  }

  // ── Private ──────────────────────────────────────────────

  private inspectionBaseFields(row?: Inspection): DynamicField[] {
    return [
      {
        name: 'date',
        type: 'date',
        label: 'Date',
        size: 'half',
        value: row?.date ?? new Date().toISOString().split('T')[0],
        syncValidators: [syncValidators.required()],
      },
      {
        name: 'frame_space',
        type: 'number',
        label: 'Frames',
        size: 'third',
        value: row?.frame_space ?? null,
        syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9999 })],
      },
      {
        name: 'population',
        type: 'number',
        label: 'Population',
        size: 'third',
        value: row?.population ?? null,
        syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9999 })],
      },
      {
        name: 'pollen',
        type: 'number',
        label: 'Pollen',
        size: 'third',
        value: row?.pollen ?? null,
        syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9999 })],
      },
      {
        name: 'honey',
        type: 'number',
        label: 'Honey',
        size: 'third',
        value: row?.honey ?? null,
        syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9999 })],
      },
      {
        name: 'opened_brood',
        type: 'number',
        label: 'Egg',
        size: 'third',
        value: row?.opened_brood ?? null,
        syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9999 })],
      },
      {
        name: 'closed_brood',
        type: 'number',
        label: 'Closed Brood',
        size: 'third',
        value: row?.closed_brood ?? null,
        syncValidators: [syncValidators.required(), syncValidators.rangeNumber({ min: 0, max: 9999 })],
      },
      { name: 'varroa', type: 'toggle', label: 'Varroa', size: 'half', value: !!row?.varroa },
      { name: 'american_foulbrood', type: 'toggle', label: 'Amer. Foulbrood', size: 'half', value: !!row?.american_foulbrood },
      { name: 'european_foulbrood', type: 'toggle', label: 'Eur. Foulbrood', size: 'half', value: !!row?.european_foulbrood },
      { name: 'nosema', type: 'toggle', label: 'Nosema', size: 'half', value: !!row?.nosema },
      { name: 'queen_exists', type: 'toggle', label: 'Queenright', size: 'half', value: row ? !!row.queen_exists : true },
      { name: 'queen_cells', type: 'toggle', label: 'Queen Cells', size: 'half', value: !!row?.queen_cells },
      {
        name: 'queen_year',
        type: 'number',
        label: 'Queen Year',
        size: 'half',
        value: row?.queen_year ?? null,
        syncValidators: [syncValidators.rangeNumber({ min: 2000, max: 2100 })],
      },
    ];
  }

  private toPayload(value: InspectionFormValue, beehiveId: number) {
    return {
      beehive_id: beehiveId,
      date: value.date,
      frame_space: Number(value.frame_space) || 0,
      population: Number(value.population) || 0,
      pollen: Number(value.pollen) || 0,
      honey: Number(value.honey) || 0,
      opened_brood: Number(value.opened_brood) || 0,
      closed_brood: Number(value.closed_brood) || 0,
      varroa: value.varroa ? 1 : 0,
      american_foulbrood: value.american_foulbrood ? 1 : 0,
      european_foulbrood: value.european_foulbrood ? 1 : 0,
      nosema: value.nosema ? 1 : 0,
      queen_exists: value.queen_exists ? 1 : 0,
      queen_cells: value.queen_cells ? 1 : 0,
      queen_year: value.queen_year ? Number(value.queen_year) : null,
    } as const;
  }
}
