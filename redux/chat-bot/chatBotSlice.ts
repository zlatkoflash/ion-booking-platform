import { createSlice } from "@reduxjs/toolkit";

export interface IChatBotSlice{
  isOpen: boolean;
  // tour: any;
  readyQuestions:{
    q: string;
    answered: boolean;
  }[]
}


const initialState: IChatBotSlice = {
  isOpen: false,
  // tour: null,
  readyQuestions: []
}

export const chatBotSlice = createSlice({

  name: 'chatBot',
  initialState,
  reducers: {
    setOpen: (state, action) => {
      state.isOpen = action.payload;
    },
    /*setTour: (state, action) => {
      state.tour = action.payload;
    },*/
    setReadyQuestions: (state, action) => {
      state.readyQuestions = action.payload;
    },
    setReadyQuestionAnswered: (state, action) => {
      state.readyQuestions = state.readyQuestions.map(q => q.q === action.payload ? { ...q, answered: true } : q);
    }
  }
})

export const { 
  setOpen, 
  // setTour, 
  setReadyQuestions, setReadyQuestionAnswered } = chatBotSlice.actions;
