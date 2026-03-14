import { Injectable } from '@angular/core';
import { IBin } from '../interfaces';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable()
export class BinService {
  private bines: IBin[] = [...data];

  getBines(): Observable<IBin[]> {
    return of(this.bines).pipe(delay(100));
  }

  addBin(bin: Partial<IBin>): Observable<IBin> {
    if (!bin.idBin || !bin.idInstitucion || !bin.descripcion) {
      return throwError(() => new Error('ID Bin, Institución y descripción son requeridos'));
    }

    const nuevo: IBin = {
      idInstitucion: bin.idInstitucion,
      idBin: bin.idBin,
      descripcion: bin.descripcion,
      idMembresia: bin.idMembresia ?? '',
      descMembresia: bin.descMembresia ?? '',
      idProducto: bin.idProducto ?? '',
      descProducto: bin.descProducto ?? '',
      top: bin.top ?? false,
      activo: bin.activo ?? true
    };

    this.bines.push(nuevo);
    return of(nuevo).pipe(delay(300));
  }

  updateBin(bin: IBin): Observable<IBin> {
    const index = this.bines.findIndex(b => b.idBin === bin.idBin);
    if (index === -1) {
      return throwError(() => new Error('Bin no encontrado'));
    }

    const actualizado: IBin = {
      ...this.bines[index],
      ...bin
    };

    this.bines[index] = actualizado;
    return of(actualizado).pipe(delay(300));
  }

  deleteBin(idBin: string): Observable<string> {
    const index = this.bines.findIndex(b => b.idBin === idBin);
    if (index === -1) {
      return throwError(() => new Error('Bin no encontrado'));
    }
    this.bines.splice(index, 1);
    return of(idBin).pipe(delay(300));
  }
}

const data: IBin[] = [
  {
    idInstitucion: 1,
    idBin: '400012',
    descripcion: 'VISA CLÁSICA BCP',
    idMembresia: '1',
    descMembresia: 'VISA',
    idProducto: '1',
    descProducto: 'CRÉDITO',
    top: true,
    activo: true
  },
  {
    idInstitucion: 2,
    idBin: '510023',
    descripcion: 'MASTERCARD ORO SCOTIABANK',
    idMembresia: '2',
    descMembresia: 'MASTERCARD',
    idProducto: '1',
    descProducto: 'CRÉDITO',
    top: false,
    activo: true
  },
  {
    idInstitucion: 6,
    idBin: '411134',
    descripcion: 'VISA PLATINUM INTERBANK',
    idMembresia: '1',
    descMembresia: 'VISA',
    idProducto: '2',
    descProducto: 'DÉBITO',
    top: true,
    activo: true
  }
];
