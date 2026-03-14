import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { ButtonModule, DropdownModule, GridModule, LoadingButtonModule, ModalModule, TooltipDirective } from "@coreui/angular-pro";
import { ICellRendererAngularComp } from "ag-grid-angular";

@Component({
  selector: 'app-actions-for-institucion',
  templateUrl: './actions.component.html',
  styles: [
    `
    `
  ],
  imports: [
    ButtonModule,
    LoadingButtonModule,
    GridModule,
    TooltipDirective,
    DropdownModule,
    CommonModule,
    ModalModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActionsForInstitucionComponent implements ICellRendererAngularComp {
  public idInstitucion = signal(0);
  public params : any;
  protected loadingDownload = signal(false);
  agInit(params: any): void {
    this.params = params;
    this.idInstitucion.set(params.data.idInstitucion);
  }
  refresh(params: any): boolean {
    this.idInstitucion.set(params.data.idInstitucion);
    return true;
  }
  onDownloadClick() {
    this.loadingDownload.set(true);
    setTimeout(() => {
      this.loadingDownload.set(false);
    }, 2000);
  }
  onConfigClick() {
    this.params.clicked(this.params.data)
  }
}
