import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  searchQuery: string;
  selectedCategoryId: number | null;
  sidebarOpen: boolean;
}

const initialState: UIState = {
  searchQuery: "",
  selectedCategoryId: null,
  sidebarOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<number | null>) => {
      state.selectedCategoryId = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
  },
});

export const {
  setSearchQuery,
  setSelectedCategory,
  toggleSidebar,
  setSidebarOpen,
} = uiSlice.actions;
export default uiSlice.reducer;
