import { ChangeDetectionStrategy, Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IBinForm } from '../../../../../interfaces';
import { form, FormField, max, maxLength, min, pattern, required, minLength } from '@angular/forms/signals';
import { ButtonModule, FormModule, GridModule, ModalModule } from '@coreui/angular-pro';
import { UpperCaseDirective } from '../../../../../directives';
import { BinService } from '../../../../../services';

@Component({
  selector: 'app-bin-modal-form',
  templateUrl: './modal-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ModalModule,
    ButtonModule,
    FormField,
    GridModule,
    FormModule,
    UpperCaseDirective
  ]
})
export class BinModalFormComponent {
  @Output() onSaved = new EventEmitter<void>();
  visible = signal(false);
  isEditing = signal(false);
  protected readonly service = inject(BinService);

  registerModel = signal<IBinForm>({
    idInstitucion: 1,
    idBin: '',
    descripcion: '',
    idMembresia: '',
    descMembresia: '',
    idProducto: '',
    descProducto: '',
    top: false,
    activo: true
  });

  registerForm = form(this.registerModel, (schemaPath) => {
    required(schemaPath.idBin, { message: 'El ID Bin es requerido' });
    minLength(schemaPath.idBin, 4, { message: 'Debe tener al menos 4 caracteres' });
    pattern(schemaPath.idBin, /^[a-zA-Z0-9]+$/, { message: 'Solo se permiten caracteres alfanuméricos' });
    
    required(schemaPath.idInstitucion, { message: 'El ID de la institución es requerido' });
    min(schemaPath.idInstitucion, 1, { message: 'El ID de la institución debe ser mayor a 0' });
    max(schemaPath.idInstitucion, 999, { message: 'El ID de la institución debe ser menor a 999' });
    
    required(schemaPath.descripcion, { message: 'La descripción es requerida' });
    maxLength(schemaPath.descripcion, 255, { message: 'La descripción no puede exceder los 255 caracteres' });
    pattern(schemaPath.descripcion, /^(?!\s*$).+/, { message: 'La descripción no puede contener solo espacios' });
  });

  isFieldInvalid(fieldName: keyof IBinForm) {
    const field = this.registerForm[fieldName];
    if (!field) return false;
    return field().invalid() && (field().dirty() || field().touched());
  }

  onModalVisibleChange(visible: boolean) {
    this.visible.set(visible);
    if (!visible) {
      this.registerForm().reset();
      this.registerModel.update(() => ({
        idInstitucion: 1,
        idBin: '',
        descripcion: '',
        idMembresia: '',
        descMembresia: '',
        idProducto: '',
        descProducto: '',
        top: false,
        activo: true
      }));
      this.isEditing.set(false);
    }
  }

  openModal(bin?: IBinForm) {
    if (bin) {
      this.registerModel.update(() => ({ ...bin }));
      this.isEditing.set(true);
    } else {
      this.isEditing.set(false);
    }
    this.visible.set(true);
  }

  save() {
    this.registerForm().markAsTouched();
    if (this.registerForm().valid()) {
      const data = this.registerForm().value();
      if (this.isEditing()) {
        this.service.updateBin(data as any).subscribe(() => {
          this.visible.set(false);
          this.onSaved.emit();
        });
      } else {
        this.service.addBin(data as any).subscribe(() => {
          this.visible.set(false);
          this.onSaved.emit();
        });
      }
    }
  }
}
