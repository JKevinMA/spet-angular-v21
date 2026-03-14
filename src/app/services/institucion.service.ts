import { Injectable } from '@angular/core';
import { IInstitucion } from '../interfaces';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable()
export class InstitucionService {
  // mantenemos copia interna para simular backend mutable
  private instituciones: IInstitucion[] = [...data];

  /**
   * Retorna la lista de instituciones.
   *
   * La función es asíncrona y retorna un `Observable` con un pequeño delay
   * para emular la latencia de una llamada al servidor.
   */
  getInstituciones(): Observable<IInstitucion[]> {
    return of(this.instituciones).pipe(delay(100));
  }

  /**
   * Registra una nueva institución en el mock.
   * @param institucion Objeto parcial con los datos a guardar (id opcional)
   * @returns Observable que emite la institución creada
   */
  addInstitucion(institucion: Partial<IInstitucion>): Observable<IInstitucion> {
    if (!institucion.descripcion || !institucion.descripcionCorta) {
      return throwError(() => new Error('Descripción y descripción corta son requeridas'));
    }

    const nextId = this.instituciones.length > 0
      ? Math.max(...this.instituciones.map(i => i.idInstitucion)) + 1
      : 1;

    const nuevo: IInstitucion = {
      idInstitucion: nextId,
      descripcion: institucion.descripcion,
      descripcionCorta: institucion.descripcionCorta,
      integracionS3: institucion.integracionS3 ?? false,
      activo: institucion.activo ?? true
    };

    this.instituciones.push(nuevo);
    return of(nuevo).pipe(delay(300));
  }

  /**
   * Actualiza una institución existente.
   * Busca por idInstitucion y sobreescribe los campos proporcionados.
   *
   * @param institucion El objeto completo con id.
   * @returns Observable con la institución actualizada o error si no existe.
   */
  updateInstitucion(institucion: IInstitucion): Observable<IInstitucion> {
    const index = this.instituciones.findIndex(i => i.idInstitucion === institucion.idInstitucion);
    if (index === -1) {
      return throwError(() => new Error('Institución no encontrada'));
    }

    // mantengo objeto actual y mezclo cambios
    const actual = this.instituciones[index];
    const actualizado: IInstitucion = {
      ...actual,
      ...institucion
    };

    this.instituciones[index] = actualizado;
    return of(actualizado).pipe(delay(300));
  }

  /**
   * Elimina una institución del listado mock.
   * Si el id no existe, retorna error.
   *
   * @param id Identificador de la institución a borrar
   * @returns Observable que emite el id eliminado
   */
  deleteInstitucion(id: number): Observable<number> {
    const index = this.instituciones.findIndex(i => i.idInstitucion === id);
    if (index === -1) {
      return throwError(() => new Error('Institución no encontrada'));
    }
    this.instituciones.splice(index, 1);
    return of(id).pipe(delay(300));
  }
}
const data: IInstitucion[] = [
  {
    idInstitucion: 1,
    descripcion: 'BANCO DE CRÉDITO DEL PERÚ',
    descripcionCorta: 'BCP',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 2,
    descripcion: 'SCOTIABANK PERÚ S.A.A.',
    descripcionCorta: 'SCOTIABANK',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 3,
    descripcion: 'FINANCIERA CONFIANZA S.A.',
    descripcionCorta: 'F. CONFIANZA',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 4,
    descripcion: 'CAJA PIURA S.A.',
    descripcionCorta: 'C. PIURA',
    integracionS3: false,
    activo: false
  },
  {
    idInstitucion: 5,
    descripcion: 'MI BANCO S.A.',
    descripcionCorta: 'MI BANCO',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 6,
    descripcion: 'INTERBANK DEL PERÚ S.A.',
    descripcionCorta: 'INTERBANK',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 7,
    descripcion: 'BANCO AZTECA DEL PERÚ S.A.',
    descripcionCorta: 'B. AZTECA',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 8,
    descripcion: 'BANCO INTERAMERICANO DE FINANZAS S.A.',
    descripcionCorta: 'BIF',
    integracionS3: true,
    activo: false
  },
  {
    idInstitucion: 9,
    descripcion: 'CAJA METROPOLITANA DE LIMA',
    descripcionCorta: 'C. METROPOLITANA',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 10,
    descripcion: 'BANCO FALABELLA PERÚ S.A.',
    descripcionCorta: 'B. FALABELLA',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 11,
    descripcion: 'CAJA RURAL DE AHORRO Y CRÉDITO SIERRA CENTRAL',
    descripcionCorta: 'CAJA SIERRA',
    integracionS3: false,
    activo: false
  },
  {
    idInstitucion: 12,
    descripcion: 'FINANCIERA EDYFICAR S.A.',
    descripcionCorta: 'F. EDYFICAR',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 13,
    descripcion: 'CREDICORP CAPITAL ASSET MANAGEMENT S.A.',
    descripcionCorta: 'CREDIE CAPITAL',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 14,
    descripcion: 'BANCO INVERSION SANTANDER PERÚ S.A.',
    descripcionCorta: 'SANTANDER',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 15,
    descripcion: 'BANCO PICHINCHA DEL PERÚ S.A.',
    descripcionCorta: 'PICHINCHA',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 16,
    descripcion: 'CAJA AREQUIPA INSTITUCIÓN MICROFINANCIERA',
    descripcionCorta: 'CAJA AREQUIPA',
    integracionS3: true,
    activo: false
  },
  {
    idInstitucion: 17,
    descripcion: 'BANCO GNB SUDAMERIS S.A.',
    descripcionCorta: 'GNB SUDAMERIS',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 18,
    descripcion: 'FINANCIERA CREDISCOTIA S.A.',
    descripcionCorta: 'CREDISCOTIA',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 19,
    descripcion: 'CAJA CUSCO SOCIEDAD MERCANTIL',
    descripcionCorta: 'CAJA CUSCO',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 20,
    descripcion: 'BANCO RIPLEY PERÚ S.A.',
    descripcionCorta: 'RIPLEY',
    integracionS3: true,
    activo: false
  },
  {
    idInstitucion: 21,
    descripcion: 'FINANCIERA CONFIANZA S.A. SC',
    descripcionCorta: 'F. CONFIANZA SC',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 22,
    descripcion: 'CAJA PUCALLPA INSTITUCIÓN MICROFINANCIERA',
    descripcionCorta: 'CAJA PUCALLPA',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 23,
    descripcion: 'BANCO CAPITAL S.A.',
    descripcionCorta: 'CAPITAL',
    integracionS3: false,
    activo: false
  },
  {
    idInstitucion: 24,
    descripcion: 'FINANCIERA NOMURA PERÚ S.A.',
    descripcionCorta: 'NOMURA',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 25,
    descripcion: 'CAJA TRUJILLO INSTITUCIÓN MICROFINANCIERA',
    descripcionCorta: 'CAJA TRUJILLO',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 26,
    descripcion: 'BANCO ESTRUCTURADOR PERUANO S.A.',
    descripcionCorta: 'B. ESTRUCTURADOR',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 27,
    descripcion: 'CAJA ICA INSTITUCIÓN MICROFINANCIERA',
    descripcionCorta: 'CAJA ICA',
    integracionS3: false,
    activo: false
  },
  {
    idInstitucion: 28,
    descripcion: 'FINANCIERA EFECTIVA S.A.',
    descripcionCorta: 'EFECTIVA',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 29,
    descripcion: 'CAJA TACNA INSTITUCIÓN MICROFINANCIERA',
    descripcionCorta: 'CAJA TACNA',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 30,
    descripcion: 'BANCO SAGRADO CORAZON S.A.',
    descripcionCorta: 'B. CORAZON',
    integracionS3: true,
    activo: false
  },
  {
    idInstitucion: 31,
    descripcion: 'FINANCIERA ALFA S.A.',
    descripcionCorta: 'ALFA',
    integracionS3: false,
    activo: true
  },
  {
    idInstitucion: 32,
    descripcion: 'CAJA HUANCAYO INSTITUCIÓN MICROFINANCIERA',
    descripcionCorta: 'CAJA HUANCAYO',
    integracionS3: true,
    activo: true
  },
  {
    idInstitucion: 33,
    descripcion: 'FINANCIERA SOLIDARIA S.A.',
    descripcionCorta: 'SOLIDARIA',
    integracionS3: false,
    activo: true
  }
]
