import { CatalogProvider } from './types';
import { DemoCatalogProvider } from './demoClient';
import { ShopifyStorefrontProvider } from './shopifyClient';
import { ENV } from '../../config/env';

let demoProviderInstance: DemoCatalogProvider | null = null;
let liveProviderInstance: ShopifyStorefrontProvider | null = null;

export function getProvider(forceDemo?: boolean): CatalogProvider {
  const useDemo = forceDemo !== undefined ? forceDemo : ENV.useDemoData;

  if (useDemo) {
    if (!demoProviderInstance) {
      demoProviderInstance = new DemoCatalogProvider();
    }
    return demoProviderInstance;
  }

  if (!liveProviderInstance) {
    liveProviderInstance = new ShopifyStorefrontProvider();
  }
  return liveProviderInstance;
}

export * from './types';
export * from './demoData';
