import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule, CardModule, ColorModeService, FormModule, GridModule, ModalModule, TooltipModule } from '@coreui/angular-pro';
import { AgGridAngular } from "ag-grid-angular";
import { type ColDef } from "ag-grid-community";
import { IBin } from '../../../interfaces';
import { BinService } from '../../../services';
import { BooleanBadgeComponent, BooleanSelectFilterComponent } from '../../../shared';
import { BasicActionsComponent } from '../../../shared/basic-actions/basic-actions.component';
import { DEFAULT_GRID_OPTIONS, myDarkTheme, myLightTheme } from '../../../constants';
import { BinModalFormComponent } from './components/modal-form/modal-form.component';

@Component({
  selector: 'app-bines',
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    GridModule,
    AgGridAngular,
    ModalModule,
    TooltipModule,
    FormModule,
    FormsModule,
    BinModalFormComponent
  ],
  templateUrl: './bines.component.html',
  styleUrl: './bines.component.css',
  providers: [
    BinService
  ]
})
export class BinesComponent {
  @ViewChild(BinModalFormComponent) modalForm!: BinModalFormComponent;
  
  readonly #colorModeService = inject(ColorModeService);
  protected readonly service = inject(BinService);
  
  public gridOptions: any = {
    ...DEFAULT_GRID_OPTIONS
  };

  protected rowData = signal<IBin[]>([]);
  protected loading = signal(false);
  protected searchText = signal('');
  protected gridApi: any;

  protected currentTheme = computed(() => {
    return this.#colorModeService.colorMode() === 'dark' ? myDarkTheme : myLightTheme;
  });

  protected visibleDeleteModal = signal(false);
  protected binToDelete = signal<IBin | null>(null);

  protected colDefs: ColDef[] = [
    { field: "idInstitucion", headerName: "ID Inst.", sortable: true, filter: true, width: 100 },
    { field: "idBin", headerName: "ID Bin", sortable: true, filter: true, width: 120 },
    { field: "descripcion", headerName: "Descripción", sortable: true, filter: true, flex: 2 },
    { field: "descMembresia", headerName: "Membresía", sortable: true, filter: true, width: 150 },
    { field: "descProducto", headerName: "Producto", sortable: true, filter: true, width: 150 },
    { field: "top", headerName: "Top", cellStyle: { textAlign: 'center' }, cellRenderer: BooleanBadgeComponent, cellRendererParams: { labelWhenTrue: 'Sí', labelWhenFalse: 'No' }, sortable: true, filter: BooleanSelectFilterComponent, filterParams: { trueLabel: 'Sí', falseLabel: 'No', filterTitle: 'Top:' }, width: 100 },
    { field: "activo", headerName: "Estado", cellStyle: { textAlign: 'center' }, cellRenderer: BooleanBadgeComponent, cellRendererParams: { labelWhenTrue: 'Activo', labelWhenFalse: 'Inactivo' }, sortable: true, filter: BooleanSelectFilterComponent, filterParams: { trueLabel: 'Activo', falseLabel: 'Inactivo', filterTitle: 'Estado:' }, width: 120 },
    {
      headerName: "Acciones", sortable: false, width: 120, cellRenderer: BasicActionsComponent, cellRendererParams: {
        onEditClick: (data: any) => { 
          if (this.modalForm) {
            this.modalForm.openModal(data);
          }
        },
        onDeleteClick: (data: any) => {
          this.binToDelete.set(data as IBin);
          this.visibleDeleteModal.set(true);
        }
      }
    }
  ];

  protected loadData() {
    this.loading.set(true);
    this.service.getBines().subscribe({
      next: (data) => {
        this.rowData.update(() => data);
      },
      error: (error) => {
        console.error('Error al cargar bines:', error);
      },
      complete: () => {
        this.loading.set(false);
      }
    });
  }

  protected onGridReady(params: any) {
    this.loadData();
    this.gridApi = params.api;
  }

  protected openAddModal() {
    if (this.modalForm) {
      this.modalForm.openModal();
    }
  }

  protected confirmDelete() {
    const bin = this.binToDelete();
    if (bin) {
      console.log('Eliminando Bin:', bin.idBin);
      this.service.deleteBin(bin.idBin).subscribe(() => {
        this.loadData();
        this.visibleDeleteModal.set(false);
        this.binToDelete.set(null);
      });
    }
  }

  protected onExportAllRecordsClick() {
    const columns = this.colDefs.map(col => col.field);
    this.gridApi.exportDataAsCsv({
      columnKeys: columns,
      fileName: 'bines.csv',
      processCellCallback: (params: any) => {
        const colId = params.column.getColId();
        const value = params.value;
        switch (colId) {
          case 'activo':
            return value ? 'Activo' : 'Inactivo';
          case 'top':
            return value ? 'Sí' : 'No';
          default:
            return value;
        }
      }
    });
  }
}
