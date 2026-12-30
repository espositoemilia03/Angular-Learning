import { Routes } from '@angular/router';
import { Catalog } from './catalog/catalog';
import { Checkout } from './checkout/checkout';

export const routes: Routes = [
  { path: '', component: Catalog, title: 'Tech & Goods Store' },
  { path: 'checkout', component: Checkout, title: 'Checkout · Tech & Goods Store' },
  { path: '**', redirectTo: '' },
];
