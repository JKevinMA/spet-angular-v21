import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IInstitucionForm } from '../../../../../interfaces';
import { form, FormField, max, maxLength, min, pattern, required } from '@angular/forms/signals';
import { ButtonModule, FormModule, GridModule, ModalModule } from '@coreui/angular-pro';
import { UpperCaseDirective } from '../../../../../directives';

@Component({
  selector: 'app-institucion-modal-form',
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
export class InstitucionModalFormComponent {
  visible = signal(false);
  isEditing = signal(false);
  registerModel = signal<IInstitucionForm>({
    idInstitucion: 1,
    descripcion: '',
    descripcionCorta: '',
    integracionS3: false,
    activo: false
  });
  registerForm = form(this.registerModel, (schemaPath) => {
    required(schemaPath.idInstitucion, { message: 'El ID de la institución es requerido' });
    min(schemaPath.idInstitucion, 1, { message: 'El ID de la institución debe ser mayor a 0' });
    max(schemaPath.idInstitucion, 999, { message: 'El ID de la institución debe ser menor a 999' });
    required(schemaPath.descripcion, { message: 'La descripción es requerida' });
    maxLength(schemaPath.descripcion, 255, { message: 'La descripción no puede exceder los 255 caracteres' });
    pattern(schemaPath.descripcion, /^(?!\s*$).+/, { message: 'La descripción no puede contener solo espacios' });
    required(schemaPath.descripcionCorta, { message: 'La descripción corta es requerida' });
    pattern(schemaPath.descripcionCorta, /^(?!\s*$).+/, { message: 'La descripción corta no puede contener solo espacios' });
  })

  isIdInstitucionInvalid = computed(() => {
    const field = this.registerForm.idInstitucion();
    return field.invalid() && (field.dirty() || field.touched());
  });

  isDescripcionInvalid = computed(() => {
    const field = this.registerForm.descripcion();
    return field.invalid() && (field.dirty() || field.touched());
  });

  isDescripcionCortaInvalid = computed(() => {
    const field = this.registerForm.descripcionCorta();
    return field.invalid() && (field.dirty() || field.touched());
  });

  onModalVisibleChange(visible: boolean) {
    this.visible.set(visible);
    if (!visible) {
      this.registerForm().reset();
      this.registerModel.update(() => ({
        idInstitucion: 1,
        descripcion: '',
        descripcionCorta: '',
        integracionS3: false,
        activo: false
      }));
      this.isEditing.set(false);
    }
  }

  openModal(institucion?: IInstitucionForm) {
    if (institucion) {
      this.registerModel.update(() => ({ ...institucion }));
      this.isEditing.set(true);
    } else {
      this.isEditing.set(false);
    }
    this.visible.set(true);
  }
}
