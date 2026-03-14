import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';
import { ButtonModule, GridModule, TooltipModule } from '@coreui/angular-pro';

@Component({
  selector: 'app-basic-actions',
  template: `
    <c-row class="justify-content-center align-items-center g-1">
       <c-col class="col-auto">
        <button (click)="onEditClick()" cTooltip="Editar" size="sm" variant="ghost" color="primary"
          cButton><i class="bi bi-pencil-fill"></i></button>
      </c-col>
      <c-col class="col-auto">
        <button (click)="onDeleteClick()" cTooltip="Eliminar" size="sm" variant="ghost" color="danger"
          cButton><i class="bi bi-trash-fill"></i></button>
      </c-col>
    </c-row>
  `,
  imports: [CommonModule, GridModule, TooltipModule, ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BasicActionsComponent implements ICellRendererAngularComp {
  params:any;
  agInit(params: ICellRendererParams<any, any, any>): void {
    this.params = params;
  }
  refresh(params: ICellRendererParams<any, any, any>): boolean {
    return true;
  }
  onEditClick() {
    this.params.onEditClick(this.params.data);
  }
  onDeleteClick() {
    this.params.onDeleteClick(this.params.data);
  }
}

