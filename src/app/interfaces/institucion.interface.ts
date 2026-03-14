export interface IInstitucion {
  idInstitucion: number;
  descripcion: string;
  descripcionCorta: string;
  integracionS3: boolean;
  activo: boolean;
}
export interface IInstitucionForm extends IInstitucion { }
