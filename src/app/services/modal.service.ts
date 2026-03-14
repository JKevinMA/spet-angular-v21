import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  EnvironmentInjector,
  Injectable,
  Injector,
  Type
} from '@angular/core';
import { Subject, Observable } from 'rxjs';

/**
 * Referencia al modal abierto, permite cerrarlo y suscribirse a su cierre.
 */
export class BsModalRef<T = any, R = any> {
  public content?: T;
  private _onHidden = new Subject<R | undefined>();

  constructor(private closeCallback: () => void) {}

  public get onHidden(): Observable<R | undefined> {
    return this._onHidden.asObservable();
  }

  public hide(result?: R): void {
    this._onHidden.next(result);
    this._onHidden.complete();
    this.closeCallback();
  }

  public close(result?: R): void {
    this.hide(result);
  }
}

/**
 * Opciones de configuración del modal, similar a ngx-bootstrap.
 */
export interface ModalOptions<T = any> {
  initialState?: Partial<T>;
  [key: string]: any;
}

/**
 * Servicio dinámico para renderizar componentes modales sin necesidad de @ViewChild.
 */
@Injectable({
  providedIn: 'root'
})
export class BsModalService {
  constructor(
    private appRef: ApplicationRef,
    private environmentInjector: EnvironmentInjector,
    private injector: Injector
  ) {}

  public show<T>(component: Type<T>, config?: ModalOptions<T>): BsModalRef<T> {
    let componentRef: ComponentRef<T>;
    let domElem: HTMLElement;

    // 1. Crear la referencia que nos permitirá cerrarlo y limpiar memoria
    const bsModalRef = new BsModalRef<T>(() => {
      if (componentRef) {
        this.appRef.detachView(componentRef.hostView);
        componentRef.destroy();
        if (domElem && domElem.parentNode) {
          domElem.parentNode.removeChild(domElem);
        }
      }
    });

    // 2. Crear un inyector para que el componente hijo pueda pedir el BsModalRef
    // Ej: constructor(public bsModalRef: BsModalRef) {}
    const elementInjector = Injector.create({
      providers: [{ provide: BsModalRef, useValue: bsModalRef }],
      parent: this.injector
    });

    // 3. Crear el componente programáticamente (Angular 14+ API)
    componentRef = createComponent(component, {
      environmentInjector: this.environmentInjector,
      elementInjector: elementInjector
    });

    bsModalRef.content = componentRef.instance;

    // 4. Asignar estado inicial (initialState) igual que en ngx-bootstrap
    if (config && config.initialState) {
      Object.assign(componentRef.instance as any, config.initialState);
    }

    // 5. Acoplar a la app para que aplique el Change Detection
    this.appRef.attachView(componentRef.hostView);

    // 6. Extraer el elemento DOM e insertarlo en el body
    domElem = (componentRef.hostView as any).rootNodes[0] as HTMLElement;
    document.body.appendChild(domElem);

    // Forzar una primera detección de cambios
    componentRef.changeDetectorRef.detectChanges();

    return bsModalRef;
  }
}
