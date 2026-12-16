// src/features/checkout/services/checkoutService.ts
//
// Resolves or creates a delivery address, then calls POST /v2/checkout/from-cart on
// partlogiq-server.

import mainApi from '@/lib/api/mainApi';
import { customerService, type CreateAddressDto } from '@/features/customer/services/customerService';
import type { ApiResponse } from '@/lib/api/types';

export interface DeliveryInfo {
  firstName: string;
  lastName: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  country?: string;
  phone?: string;
}

export interface CheckoutResult {
  orderId?: string;
  paymentUrl?: string;
  [key: string]: unknown;
}

export async function checkoutFromCart(
  deliveryAddressId?: string,
  deliveryInfo?: DeliveryInfo,
): Promise<CheckoutResult> {
  let addressId = deliveryAddressId;

  if (!addressId) {
    const addresses = await customerService.getAddresses();
    if (addresses.length > 0) {
      addressId = addresses[0].id;
    } else if (deliveryInfo) {
      const dto: CreateAddressDto = {
        fullName: `${deliveryInfo.firstName} ${deliveryInfo.lastName}`,
        addressLine1: deliveryInfo.addressLine1,
        city: deliveryInfo.city,
        state: deliveryInfo.state,
        postalCode: deliveryInfo.zipCode,
        country: deliveryInfo.country ?? 'India',
        ...(deliveryInfo.phone ? { phone: deliveryInfo.phone } : {}),
      };
      const created = await customerService.createAddress(dto);
      addressId = created.id;
    }
  }

  if (!addressId) {
    throw new Error('Valid delivery address is required');
  }

  const { data } = await mainApi.post<ApiResponse<CheckoutResult>>(
    '/v2/checkout/from-cart',
    { deliveryAddressId: addressId },
  );
  return data.data;
}


export async function checkoutFromQuote(
  quoteId: string,
  deliveryAddressId?: string,
): Promise<CheckoutResult> {
  let addressId = deliveryAddressId;

  if (!addressId) {
    const addresses = await customerService.getAddresses();
    if (addresses.length > 0) {
      addressId = addresses[0].id;
    }
  }

  if (!addressId) {
    throw new Error('Valid delivery address is required');
  }

  const { data } = await mainApi.post<ApiResponse<CheckoutResult>>(
    `/v2/checkout/from-quote/${quoteId}`,
    { deliveryAddressId: addressId },
  );
  return data.data;
}