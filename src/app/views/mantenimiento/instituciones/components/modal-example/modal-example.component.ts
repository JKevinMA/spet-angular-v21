import { CommonModule } from "@angular/common";
import { Component, inject } from "@angular/core";
import { BsModalRef } from "../../../../../services";
import { ButtonModule, GridModule, ModalModule } from "@coreui/angular-pro";

@Component({
    templateUrl: 'modal-example.component.html',
    imports: [
        CommonModule,
        GridModule,
        ModalModule,
        ButtonModule
    ]
})
export class ModalExampleComponent {
    nombre = 'Kevin';
    public bsModalRef = inject(BsModalRef);
}