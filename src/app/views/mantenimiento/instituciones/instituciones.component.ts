import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BadgeModule, ButtonModule, CardModule, ColorModeService, DropdownModule, FormModule, GridModule, ModalModule, TooltipModule } from '@coreui/angular-pro';
import { IInstitucion } from '../../../interfaces';
import { CommonModule } from '@angular/common';
import { BsModalService, InstitucionService } from '../../../services';
import { AgGridAngular } from "ag-grid-angular";
import { AllCommunityModule, ModuleRegistry, type ColDef } from "ag-grid-community";
import { BooleanBadgeComponent, BooleanSelectFilterComponent } from '../../../shared/';
import { ActionsForInstitucionComponent } from './components/actions/actions.component';
import { DEFAULT_GRID_OPTIONS, myDarkTheme, myLightTheme } from '../../../constants/';
import { BasicActionsComponent } from '../../../shared/basic-actions/basic-actions.component';
import { FormsModule } from '@angular/forms';
import { InstitucionModalFormComponent } from './components/modal-form/modal-form.component';
import { ModalExampleComponent } from './components/modal-example/modal-example.component';
ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-instituciones',
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    GridModule,
    BadgeModule,
    DropdownModule,
    AgGridAngular,
    ModalModule,
    TooltipModule,
    FormModule,
    FormsModule,
    InstitucionModalFormComponent
  ],
  templateUrl: './instituciones.component.html',
  styleUrl: './instituciones.component.css',
  providers: [
    InstitucionService
  ]
})
export class InstitucionesComponent {
  @ViewChild(InstitucionModalFormComponent) modalForm!: InstitucionModalFormComponent;
  readonly #colorModeService = inject(ColorModeService);
  public gridOptions: any = {
    ...DEFAULT_GRID_OPTIONS
  }
  protected readonly service = inject(InstitucionService);
  protected readonly router = inject(Router);
  protected rowData = signal<IInstitucion[]>([]);
  protected loading = signal(false);
  protected colDefs: ColDef[] = [
    { field: "idInstitucion", headerName: "ID Institución", cellStyle: { textAlign: 'center' }, sortable: true, filter: true, width: 124 },
    { field: "descripcion", headerName: "Descripción", sortable: true, filter: true, flex: 3 },
    { field: "descripcionCorta", headerName: "Descripción Corta", sortable: true, filter: true, flex: 2 },
    { field: "integracionS3", headerName: "Integración S3", cellStyle: { textAlign: 'center' }, sortable: true, filter: BooleanSelectFilterComponent, filterParams: { trueLabel: 'Aplica', falseLabel: 'No Aplica', filterTitle: 'S3:' }, width: 130, cellRenderer: BooleanBadgeComponent, cellRendererParams: { labelWhenTrue: 'Aplica', labelWhenFalse: 'No Aplica' } },
    { field: "activo", headerName: "Estado", cellStyle: { textAlign: 'center' }, cellRenderer: BooleanBadgeComponent, cellRendererParams: { labelWhenTrue: 'Activo', labelWhenFalse: 'Inactivo' }, sortable: true, filter: BooleanSelectFilterComponent, filterParams: { trueLabel: 'Activo', falseLabel: 'Inactivo', filterTitle: 'Estado:' }, width: 120 },
    {
      headerName: "Configuraciones", sortable: false, cellRenderer: ActionsForInstitucionComponent, width: 150, cellRendererParams: {
        clicked: (data: any) => { this.visibleConfigureModal.set(true); }
      }
    },
    {
      headerName: "Acciones", sortable: false, width: 120, cellRenderer: BasicActionsComponent, cellRendererParams: {
        onEditClick: (data: any) => {
          if (this.modalForm) {
            this.modalForm.openModal(data);
          }
        },
        onDeleteClick: (data: any) => {
          this.institucionToDelete.set(data as IInstitucion);
          this.visibleDeleteModal.set(true);
        }
      }
    }
  ];
  protected currentTheme = computed(() => {
    return this.#colorModeService.colorMode() === 'dark' ? myDarkTheme : myLightTheme;
  });
  protected visibleConfigureModal = signal(false);
  protected visibleDeleteModal = signal(false);
  protected institucionToDelete = signal<IInstitucion | null>(null);
  protected readonly optionsToConfigure: { label: string, value: string, icon: string }[] = [
    { label: 'Bines y Afinidades', value: 'bines-afinidades', icon: 'bi bi-credit-card-2-front' },
    { label: 'Tipos de Emisión', value: 'tipos-emision', icon: 'bi bi-layers' },
    { label: 'Campañas', value: 'campañas', icon: 'bi bi-megaphone' },
    { label: 'Llaves', value: 'llaves', icon: 'bi bi-key' },
    { label: 'Delimitadores', value: 'delimitadores', icon: 'bi bi-code-slash' },
    { label: 'Conexiones SFTP', value: 'conexiones-sftp', icon: 'bi bi-diagram-3' },
    { label: 'Contactos', value: 'contactos', icon: 'bi bi-people' },
    { label: 'Mensajerías', value: 'mensajerias', icon: 'bi bi-chat-dots' },
    { label: 'Puntos de Entrega', value: 'puntos-entrega', icon: 'bi bi-box-seam' },
    { label: 'Cat. por Ordenamiento', value: 'categorias-ordenamiento', icon: 'bi bi-sort-down-alt' },
    { label: 'Procesos', value: 'procesos', icon: 'bi bi-gear' }
  ];
  protected searchText = signal('');
  protected gridApi: any;

  protected confirmDelete() {
    const institucion = this.institucionToDelete();
    if (institucion) {
      console.log('Eliminar registro con ID:', institucion.idInstitucion);
      //this.service.deleteInstitucion(institucion.idInstitucion)...
    }
    this.visibleDeleteModal.set(false);
    this.institucionToDelete.set(null);
  }
  protected loadData() {
    this.loading.set(true);
    this.service.getInstituciones().subscribe({
      next: (data) => {
        this.rowData.update(() => data);
      },
      error: (error) => {
        console.error('Error al cargar instituciones:', error);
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
  protected onOptionSelect(option: { label: string, value: string, icon: string }) {
    this.visibleConfigureModal.set(false);
    this.router.navigate([`/mantenimiento/institucional/${option.value}`], { queryParams: { idInstitucion: this.institucionToDelete()?.idInstitucion } });
  }
  protected onExportAllRecordsClick() {
    const columns = this.colDefs.map(col => col.field);
    this.gridApi.exportDataAsCsv({
      columnKeys: columns,
      fileName: 'instituciones.csv',
      processCellCallback: (params: any) => {
        const colId = params.column.getColId();
        const value = params.value;
        switch (colId) {
          case 'activo':
            return value ? 'Activo' : 'Inactivo';
          case 'integracionS3':
            return value ? 'Aplica' : 'No Aplica';
          default:
            return value;
        }
      }
    });
  }
  modalService = inject(BsModalService);
  abrirModalExample() {
    this.modalService.show(ModalExampleComponent, { initialState: { nombre: 'Raúl' } }).onHidden.subscribe((result) => {
      console.log('El modal se cerró y devolvió el siguiente valor:', result);
      if (result) {
        console.log('Valor retornado desde el modal: ' + result);
      }
    });
  }
}
