import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchProducts, fetchProduct } from '../../api';

export const loadProducts = createAsyncThunk('products/load', async (params) => {
  const { data } = await fetchProducts(params);
  return data;
});

export const loadProduct = createAsyncThunk('products/loadOne', async (id) => {
  const { data } = await fetchProduct(id);
  return data;
});

const productsSlice = createSlice({
  name: 'products',
  initialState: { list: [], current: null, total: 0, pages: 1, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => { state.loading = true; })
      .addCase(loadProducts.fulfilled, (state, action) => {
      state.loading = false;
      // Support both old array format (mock) and new paginated format
      state.list = Array.isArray(action.payload) ? action.payload : action.payload.products;
      state.total = action.payload.total || state.list.length;
      state.pages = action.payload.pages || 1;
    })
      .addCase(loadProducts.rejected, (state) => { state.loading = false; state.error = 'Failed to load'; })
      .addCase(loadProduct.pending, (state) => { state.loading = true; state.current = null; })
      .addCase(loadProduct.fulfilled, (state, action) => { state.loading = false; state.current = action.payload; })
      .addCase(loadProduct.rejected, (state) => { state.loading = false; });
  },
});

export default productsSlice.reducer;
