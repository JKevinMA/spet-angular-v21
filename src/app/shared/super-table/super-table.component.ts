import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ChangeDetectionStrategy,
  ViewChild,
  ElementRef,
  ContentChild,
  TemplateRef,
  ViewChildren,
  QueryList,
  ChangeDetectorRef,
  HostListener,  signal,
  computed,
  WritableSignal} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CardModule, ButtonModule, FormModule, DropdownModule, PaginationModule, BadgeModule, TooltipModule, GridModule, TableModule, AlignDirective } from '@coreui/angular-pro';
import { IconModule } from '@coreui/icons-angular';
import {
  cilSettings,
  cilFilter,
  cilArrowTop,
  cilArrowBottom,
  cilCloudDownload,
  cilX,
  cilPlus,
  cilPencil,
  cilTrash,
  cilReload,
} from '@coreui/icons';
import * as XLSX from 'xlsx';

export interface SuperTableColumn {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  filterable?: boolean;
  resizable?: boolean;
  className?: string;
  /**
   * Indica si la columna se incluye en el exportado a Excel.
   * Valor por defecto: true (se exporta).
   */
  exportable?: boolean;
}

export interface SuperTableConfig {
  pageSize?: number;
  enableSelection?: boolean;
}

@Component({
  selector: 'app-super-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    FormModule,
    DropdownModule,
    PaginationModule,
    BadgeModule,
    TooltipModule,
    IconModule,
    GridModule,
    TableModule,
    BadgeModule,
],
  templateUrl: './super-table.component.html',
  styleUrl: './super-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuperTableComponent implements OnInit {
  @Input() columns: SuperTableColumn[] = [];
  private _data = signal<any[]>([]);
  @Input() set data(v: any[]) { this._data.set(v || []); this.currentPage.set(1); }
  get data(): any[] { return this._data(); }

  @Input() config: SuperTableConfig = { pageSize: 10 };
  @Input() title: string = '';
  @Input() enableSelection: boolean = true;
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() sortChange = new EventEmitter<{ column: string; direction: 'asc' | 'desc' }>();
  @Output() filterChange = new EventEmitter<{ column: string; value: string }>();

  @ContentChild('toolbarContent') toolbarContent?: TemplateRef<any>;
  @ContentChild('cellTemplate') cellTemplate?: TemplateRef<any>;

  @ViewChildren('columnHeader') columnHeaders!: QueryList<ElementRef>;

  // Estados como señales
  searchTerm = signal('');
  // Bridge property for two-way ngModel in templates
  get searchTermValue(): string {
    return this.searchTerm();
  }
  set searchTermValue(v: string) {
    this.searchTerm.set(v);
    this.currentPage.set(1);
  }
  currentPage = signal(1);
  pageSize = signal(10);
  sortColumn = signal('');
  sortDirection = signal<'asc' | 'desc'>('asc');
  selectedRows: WritableSignal<Set<number>> = signal(new Set());
  columnFilters: WritableSignal<Map<string, Set<string>>> = signal(new Map());
  tempColumnFilters: WritableSignal<Map<string, Set<string>>> = signal(new Map());
  columnWidths: WritableSignal<Map<string, string>> = signal(new Map());
  resizingColumn: WritableSignal<string | null> = signal(null);
  openDropdowns: WritableSignal<Set<string>> = signal(new Set()); // Track which dropdowns are open

  // loading indicator flag (signal wrapped via input)
  private _loading = signal(false);
  @Input() set loading(v: boolean) { this._loading.set(v); }
  get loading(): boolean { return this._loading(); }

  // Datos procesados como computadas
  filteredData = computed(() => {
    let processed = [...this.data];

    const term = this.searchTerm().trim().toLowerCase();
    if (term) {
      processed = processed.filter(row =>
        this.columns.some(col =>
          String(row[col.key]).toLowerCase().includes(term)
        )
      );
    }

    this.columnFilters().forEach((filterValues, column) => {
      if (filterValues && filterValues.size > 0) {
        processed = processed.filter(row => filterValues.has(String(row[column])));
      }
    });

    const sc = this.sortColumn();
    if (sc) {
      const dir = this.sortDirection();
      processed.sort((a, b) => {
        const aVal = a[sc];
        const bVal = b[sc];

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return dir === 'asc' ? aVal - bVal : bVal - aVal;
        }

        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();
        const comparison = aStr.localeCompare(bStr);
        return dir === 'asc' ? comparison : -comparison;
      });
    }

    return processed;
  });

  paginatedData = computed(() => {
    const all = this.filteredData();
    const page = this.currentPage();
    const size = this.pageSize();
    const start = (page - 1) * size;
    return all.slice(start, start + size);
  });

  totalPages = computed(() => Math.ceil(this.filteredData().length / this.pageSize()));
  displayRange = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize() + 1;
    const end = Math.min(this.currentPage() * this.pageSize(), this.filteredData().length);
    const total = this.filteredData().length;
    return `${start} - ${end} de ${total}`;
  });
  allSelected = computed(() => {
    const page = this.paginatedData();
    if (page.length === 0) return false;
    const base = (this.currentPage() - 1) * this.pageSize();
    return page.every((_, idx) => this.selectedRows().has(base + idx));
  });

  // Icons
  icons = { cilFilter, cilSettings, cilArrowTop, cilArrowBottom, cilCloudDownload };

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // initialize configuration signals
    this.pageSize.set(this.config.pageSize || 10);
    this.enableSelection = this.config.enableSelection !== false ? this.enableSelection : false;
    this.initializeColumnWidths();
  }

  /**
   * Inicializa los anchos de las columnas
   */
  initializeColumnWidths(): void {
    const map = new Map(this.columnWidths());
    this.columns.forEach((col) => {
      map.set(col.key, col.width || 'auto');
    });
    this.columnWidths.set(map);
  }


  /**
   * Maneja la búsqueda global
   */
  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  /**
   * Maneja el ordenamiento
   */
  onSort(column: SuperTableColumn): void {
    if (!column.sortable) return;

    const current = this.sortColumn();
    if (current !== column.key) {
      // nuevo campo ascendente
      this.sortColumn.set(column.key);
      this.sortDirection.set('asc');
    } else {
      // mismo campo; ciclar estados asc -> desc -> none
      const dir = this.sortDirection();
      if (dir === 'asc') {
        this.sortDirection.set('desc');
      } else if (dir === 'desc') {
        this.sortColumn.set('');
        this.sortDirection.set('asc');
      }
    }

    this.sortChange.emit({ column: this.sortColumn(), direction: this.sortDirection() });
    this.currentPage.set(1);
  }

  /**
   * Obtiene la clase del ícono de ordenamiento
   */
  getSortIcon(column: SuperTableColumn): string {
    if (this.sortColumn() !== column.key) return '';
    return this.sortDirection() === 'asc' ? 'icon-up' : 'icon-down';
  }

  /**
   * Maneja el filtro de una columna (método legado, no se usa actualmente)
   */
  onColumnFilter(column: string, value: string): void {
    // Este método se mantiene por compatibilidad pero no se usa con el nuevo sistema de filtrado
    // El nuevo sistema usa toggleFilterValue, toggleAllFilters, applyColumnFilters, etc.
    this.filterChange.emit({ column, value });
  }

  /**
   * Obtiene valores únicos de una columna
   */
  getUniqueColumnValues(column: SuperTableColumn): string[] {
    // Si existen filtros temporales para esta columna (dropdown abierto), no
    // debemos aplicar el filtro de la propia columna, para que el usuario pueda
    // ver y seleccionar nuevos valores. En cambio, cuando no hay filtros
    // temporales (dropdown cerrado o tras aplicar), queremos que la lista refleje
    // la condición actual de la tabla, incluyendo el filtro aplicado en esta
    // misma columna.
    const excludeKey = this.tempColumnFilters().has(column.key) ? column.key : undefined;

    const uniqueValues = new Set<string>();
    const rows = this.getFilteredDataExcludingColumn(excludeKey);
    rows.forEach(row => {
      const value = row[column.key];
      if (value !== null && value !== undefined) {
        uniqueValues.add(String(value));
      }
    });
    return Array.from(uniqueValues).sort();
  }

  /**
   * Devuelve los datos aplicando la búsqueda global y los filtros aplicados,
   * opcionalmente excluyendo una columna (útil para calcular valores únicos)
   */
  getFilteredDataExcludingColumn(excludeColumnKey?: string): any[] {
    let rows = [...this.data];

    // Aplicar búsqueda global
    if (this.searchTerm().trim()) {
      const term = this.searchTerm().toLowerCase();
      rows = rows.filter((row) =>
        this.columns.some((col) =>
          String(row[col.key]).toLowerCase().includes(term)
        )
      );
    }

    // Combinar filtros aplicados y temporales para el cálculo de valores únicos
    const effectiveFilters: Map<string, Set<string>> = new Map();
    // empezar con los aplicados
    this.columnFilters().forEach((fv, key) => {
      effectiveFilters.set(key, new Set(fv));
    });
    // sobreescribir con los temporales cuando existan
    this.tempColumnFilters().forEach((fv, key) => {
      effectiveFilters.set(key, new Set(fv));
    });

    effectiveFilters.forEach((filterValues, column) => {
      if (excludeColumnKey && column === excludeColumnKey) return;
      if (filterValues && filterValues.size > 0) {
        rows = rows.filter((row) => filterValues.has(String(row[column])));
      }
    });

    return rows;
  }

  /**
   * Verifica si un valor de filtro está seleccionado
   */
  isFilterValueSelected(column: SuperTableColumn, value: string): boolean {
    const temp = this.tempColumnFilters().get(column.key);
    if (temp) {
      return temp.has(value);
    }
    const applied = this.columnFilters().get(column.key);
    if (applied) {
      return applied.has(value);
    }
    // Por defecto, si no hay filtros, todos los valores están seleccionados
    return true;
  }

  /**
   * Obtiene la cantidad de filtros seleccionados en una columna
   */
  getSelectedFilterCount(column: SuperTableColumn): number {
    const temp = this.tempColumnFilters().get(column.key);
    if (temp) {
      return temp.size;
    }
    const applied = this.columnFilters().get(column.key);
    if (applied) {
      return applied.size;
    }
    return this.getUniqueColumnValues(column).length;
  }

  /**
   * Toggle de un valor individual en el filtro
   */
  toggleFilterValue(column: SuperTableColumn, value: string, event: any): void {
    const tempMap = new Map(this.tempColumnFilters());
    if (!tempMap.has(column.key)) {
      // Inicializar con todos los valores si no existe
      tempMap.set(column.key, new Set(this.getUniqueColumnValues(column)));
    }
    const filter = tempMap.get(column.key)!;
    if (filter.has(value)) {
      filter.delete(value);
    } else {
      filter.add(value);
    }
    this.tempColumnFilters.set(tempMap);
  }

  /**
   * Toggle de todos los filtros en una columna
   */
  toggleAllFilters(column: SuperTableColumn, event: any): void {
    const isChecked = event.target.checked;
    const allValues = this.getUniqueColumnValues(column);
    const tempMap = new Map(this.tempColumnFilters());
    if (isChecked) {
      tempMap.set(column.key, new Set(allValues));
    } else {
      tempMap.set(column.key, new Set());
    }
    this.tempColumnFilters.set(tempMap);
  }

  /**
   * Aplica los filtros seleccionados de una columna
   */
  applyColumnFilters(column: SuperTableColumn): void {
    const filter = this.tempColumnFilters().get(column.key);
    // actualizar columna de filtros emitente como nueva instancia para señal
    const newFilters = new Map(this.columnFilters());
    if (filter && filter.size > 0 && filter.size < this.getUniqueColumnValues(column).length) {
      newFilters.set(column.key, new Set(filter));
    } else {
      newFilters.delete(column.key);
    }
    this.columnFilters.set(newFilters);
    this.filterChange.emit({ column: column.key, value: '' });
    this.currentPage.set(1);
    // Cerrar menú de filtro después de aplicar
    this.closeAllDropdowns();
  }

  /**
   * Limpia los filtros de una columna
   */
  clearColumnFilter(column: SuperTableColumn): void {
    const temp = new Map(this.tempColumnFilters());
    temp.delete(column.key);
    this.tempColumnFilters.set(temp);
    const applied = new Map(this.columnFilters());
    applied.delete(column.key);
    this.columnFilters.set(applied);
    this.filterChange.emit({ column: column.key, value: '' });
    this.currentPage.set(1);
    // Cerrar menú de filtro después de cancelar
    this.closeAllDropdowns();
  }

  /**
   * Verifica si una columna tiene filtros activos
   */
  hasActiveFilters(column: SuperTableColumn): boolean {
    return this.columnFilters().has(column.key) && this.columnFilters().get(column.key)!.size > 0;
  }

  /**
   * Ordena una columna de A a Z
   */
  onSortColumnAZ(column: SuperTableColumn): void {
    this.sortColumn.set(column.key);
    this.sortDirection.set('asc');
    this.currentPage.set(1);
    this.sortChange.emit({ column: column.key, direction: 'asc' });
  }

   /**
   * Ordena una columna de Z a A
   */
  onSortColumnZA(column: SuperTableColumn): void {
    this.sortColumn.set(column.key);
    this.sortDirection.set('desc');
    this.currentPage.set(1);
    this.sortChange.emit({ column: column.key, direction: 'desc' });
  }

  /**
   * Toggle del dropdown de filtros
   */
  toggleDropdown(columnKey: string): void {
    const open = new Set(this.openDropdowns());
    if (open.has(columnKey)) {
      open.delete(columnKey);
    } else {
      // Cerrar otros dropdowns
      open.clear();
      open.add(columnKey);

      // Inicializar filtros temporales para la columna si no existen
      const col = this.columns.find(c => c.key === columnKey);
      if (col && !this.tempColumnFilters().has(columnKey)) {
        const applied = this.columnFilters().get(columnKey);
        const temp = new Map(this.tempColumnFilters());
        if (applied && applied.size > 0) {
          // Copiar filtros aplicados
          temp.set(columnKey, new Set(Array.from(applied)));
        } else {
          // Inicializar con todos los valores únicos por defecto
          temp.set(columnKey, new Set(this.getUniqueColumnValues(col)));
        }
        this.tempColumnFilters.set(temp);
      }
    }
    this.openDropdowns.set(open);
  }

  /**
   * Cierra todos los dropdowns
   */
  closeAllDropdowns(): void {
    // reset signal with empty set
    this.openDropdowns.set(new Set());
  }

  /**
   * Verifica si un dropdown está abierto
   */
  isDropdownOpen(columnKey: string): boolean {
    return this.openDropdowns().has(columnKey);
  }

  /**
   * Handle click outside dropdowns to close them
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    // Si el click es en un botón de filtro o dentro de un dropdown, no cerrar
    if (target.closest('.dropdown')) {
      return;
    }
    this.closeAllDropdowns();
  }

  /**
   * Selecciona/deselecciona una fila
   */
  toggleRowSelection(index: number): void {
    const globalIndex = (this.currentPage() - 1) * this.pageSize() + index;
    const rows = new Set(this.selectedRows());
    if (rows.has(globalIndex)) {
      rows.delete(globalIndex);
    } else {
      rows.add(globalIndex);
    }
    this.selectedRows.set(rows);
    this.emitSelectionChange();
  }

  /**
   * Selecciona/deselecciona todas las filas en la página actual
   */
  toggleAllSelection(): void {
    const rows = new Set(this.selectedRows());
    const page = this.paginatedData();
    const base = (this.currentPage() - 1) * this.pageSize();
    if (this.allSelected()) {
      page.forEach((_, idx) => rows.delete(base + idx));
    } else {
      page.forEach((_, idx) => rows.add(base + idx));
    }
    this.selectedRows.set(rows);
    this.emitSelectionChange();
  }

  /**
   * Actualiza el estado de "seleccionar todos"
   */
  updateAllSelectedState(): void {
    // este método ya no se utiliza; allSelected es computada
  }

  /**
   * Emite el evento de selección
   */
  emitSelectionChange(): void {
    const selectedData = Array.from(this.selectedRows()).map((idx) => this.filteredData()[idx]);
    this.selectionChange.emit(selectedData);
  }

  /**
   * Verifica si una fila está seleccionada
   */
  isRowSelected(index: number): boolean {
    const globalIndex = (this.currentPage() - 1) * this.pageSize() + index;
    return this.selectedRows().has(globalIndex);
  }

  /**
   * Cambia de página
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  /**
   * Cambia el tamaño de página
   */
  changePageSize(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }
  /**
   * Obtiene el rango de números de página a mostrar
   */
  getPageNumbers(): number[] {
    const totalPages = this.totalPages();
    const currentPage = this.currentPage();
    const maxVisible = 3;
    const pages: number[] = [];

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    let start = Math.max(1, currentPage - 1);
    let end = Math.min(totalPages, start + maxVisible - 1);

    // Ajustar inicio si estamos al final
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  /**
   * Nota: `displayRange` es ahora una computed signal; no usar getter duplicado.
   */

  /**
   * Obtiene el texto del botón de seleccionar todos
   */
  get selectAllText(): string {
    return this.allSelected() ? 'Deseleccionar' : 'Seleccionar';
  }

  /**
   * Obtiene el ancho de una columna
   */
  getColumnWidth(column: SuperTableColumn): string {
    return this.columnWidths().get(column.key) || 'auto';
  }

  /**
   * Inicia el redimensionamiento de columna
   */
  startColumnResize(column: string, event: MouseEvent): void {
    if (!event.target || !(event.target as HTMLElement).classList.contains('column-resizer')) {
      return;
    }

    event.preventDefault();
    this.resizingColumn.set(column);
    const startX = event.clientX;
    const currentWidth = parseInt(this.columnWidths().get(column) || '100', 10);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(50, currentWidth + delta);
      const m = new Map(this.columnWidths());
      m.set(column, newWidth + 'px');
      this.columnWidths.set(m);
      this.cdr.markForCheck();
    };

    const handleMouseUp = () => {
      this.resizingColumn.set(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      this.cdr.markForCheck();
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }

  /**
   * Exporta los datos a Excel
   */
  exportToExcel(): void {
    const sel = this.selectedRows();
    const dataToExport = sel.size > 0
      ? Array.from(sel).map((idx) => this.filteredData()[idx])
      : this.filteredData();

    const exportData = dataToExport.map((row) => {
      const obj: any = {};
      this.columns.forEach((col) => {
        // por defecto exportable = true si no se especifica
        if (col.exportable === false) {
          return;
        }
        obj[col.label] = row[col.key];
      });
      return obj;
    });

    const sheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Datos');

    const timestamp = new Date().getTime();
    XLSX.writeFile(workbook, `export-${timestamp}.xlsx`);
  }

  /**
   * Obtiene el valor de una celda
   */
  getCellValue(row: any, column: SuperTableColumn): any {
    return row[column.key];
  }

  /**
   * Obtiene la clase CSS para una columna
   */
  getColumnClass(column: SuperTableColumn): string {
    return column.className || '';
  }
}

