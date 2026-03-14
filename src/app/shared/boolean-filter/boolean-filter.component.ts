import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IFilterAngularComp } from 'ag-grid-angular';
import { IFilterParams, IDoesFilterPassParams } from 'ag-grid-community';

export interface BooleanSelectFilterParams extends IFilterParams {
  trueLabel?: string;
  falseLabel?: string;
  filterTitle?: string;
}

@Component({
  selector: 'app-boolean-select-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="padding: 10px; min-width: 150px;">
      <div class="mb-2 text-muted small">{{ filterTitle }}</div>
      <select class="form-select form-select-sm" [(ngModel)]="filterValue" (ngModelChange)="onSelectionChange()">
        <option value="">Todos</option>
        <option value="true">{{ trueLabel }}</option>
        <option value="false">{{ falseLabel }}</option>
      </select>
    </div>
  `
})
export class BooleanSelectFilterComponent implements IFilterAngularComp {
  params!: BooleanSelectFilterParams;
  filterValue: string = '';
  trueLabel: string = 'Activo';
  falseLabel: string = 'Inactivo';
  filterTitle: string = 'Filtrar Estado:';

  agInit(params: BooleanSelectFilterParams): void {
    this.params = params;
    if (params.trueLabel) this.trueLabel = params.trueLabel;
    if (params.falseLabel) this.falseLabel = params.falseLabel;
    if (params.filterTitle) this.filterTitle = params.filterTitle;
  }

  onSelectionChange() {
    this.params.filterChangedCallback();
  }

  isFilterActive(): boolean {
    return this.filterValue !== '';
  }

  doesFilterPass(params: IDoesFilterPassParams): boolean {
    const value = this.params.getValue(params.node);
    const booleanVal = this.filterValue === 'true';
    return value === booleanVal;
  }

  getModel() {
    return this.isFilterActive() ? { value: this.filterValue } : null;
  }

  setModel(model: any) {
    this.filterValue = model ? model.value : '';
  }
}
