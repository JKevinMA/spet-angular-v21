import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { BadgeModule } from "@coreui/angular-pro";
import { ICellRendererAngularComp } from "ag-grid-angular";
import { ICellRendererParams } from "ag-grid-community";

@Component({
  selector: 'app-boolean-badge',
  imports: [
    CommonModule,
    BadgeModule
  ],
  template: `<c-badge [color]="value ? 'success' : 'danger'">{{ value ? labelWhenTrue() : labelWhenFalse() }}</c-badge>`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BooleanBadgeComponent implements ICellRendererAngularComp{
  public value: boolean = false;
  public labelWhenTrue = signal<string>('Sí');
  public labelWhenFalse = signal<string>('No');
  agInit(params: any): void {
    this.value = params.value;
    params.labelWhenTrue && this.labelWhenTrue.set(params.labelWhenTrue);
    params.labelWhenFalse && this.labelWhenFalse.set(params.labelWhenFalse);
  }
  refresh(params: ICellRendererParams<any, any, any>): boolean {
    this.value = params.value;
    return true;
  }
}
