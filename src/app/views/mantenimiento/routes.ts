import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Mantenimiento'
    },
    children: [
      {
        path: '',
        redirectTo: 'institucional',
        pathMatch: 'full'
      },
      {
        path: 'institucional',
        children: [
          {
            path: '',
            data: {
              title: 'Institucional'
            },
            children: [
              {
                path: '',
                redirectTo: 'instituciones',
                pathMatch: 'full'
              },
              {
                path: 'instituciones',
                data: {
                  title: 'Instituciones'
                },
                loadComponent: () => import('./instituciones/instituciones.component').then(m => m.InstitucionesComponent),
              },
              {
                path: 'bines-afinidades',
                data: {
                  title: 'Bines y Afinidades'
                },
                loadComponent: () => import('./bines/bines.component').then(m => m.BinesComponent),
              }
            ]
          }
        ]
      }
    ]
  }
];

