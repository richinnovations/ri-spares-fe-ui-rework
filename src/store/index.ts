import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './modules/search/slice';
import cartReducer from './modules/cart/slice';
import checkoutReducer from './modules/checkout/checkoutSlice';
import authReducer from './modules/auth/slice';
import garageReducer from '@/features/garage/store/garageSlice';
import { listenerMiddleware } from './listeners';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    search: searchReducer,
    cart: cartReducer,
    checkout: checkoutReducer,
    garage: garageReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).prepend(listenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
