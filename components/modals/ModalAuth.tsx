"use client";

import LoginForm, { LoginDetailsTemplate } from "@/app/[locale]/user/auth/login/LoginForm";
import SignupForm, { SignUpDetailsTemplate } from "@/app/[locale]/user/auth/signup/SignupForm";
import { setShowModalAuth } from "@/redux/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useRef, useState } from "react";
/*import {
  // Button, 
  Modal
} from "react-bootstrap";*/
import ModalCloseButton from "./ModalCloseButton";
import ForgotPasswordForm, { ForgotPasswordDetailsTemplate } from "@/app/[locale]/user/auth/forgot-password/ForgotPasswordFormt";
import { Button, Input, SheetGrip } from "@/components-tailwind/shared";
import { IconButton } from "@/components-tailwind/icons";

/*export default function ModalAuth() {

  // const [show, setShow] = useState(false);
  const dispatch = useAppDispatch();

  const handleClose = () => {
    dispatch(setShowModalAuth({ show: false, contentType: "login" }))
  };

  const modalAuth = useAppSelector((state) => state.auth.modalAuth);

  return <>
    <Modal show={modalAuth.show} onHide={handleClose} centered className="auth-modal">


      <ModalCloseButton onClick={() => {
        dispatch(setShowModalAuth({ show: false, contentType: "login" }))
      }} />

      <Modal.Body>

        {
          modalAuth.contentType === "login" && <LoginForm />
        }
        {
          modalAuth.contentType === "signup" && <SignupForm />
        }
        {
          modalAuth.contentType === "forgot-password" && <ForgotPasswordForm />
        }

      </Modal.Body>
    </Modal>
  </>
}*/

export function ModalAuthTemplate() {

  const panelRef = useRef(null);
  const modalAuth = useAppSelector((state) => state.auth.modalAuth);
  // console.log("modalAuth::::", modalAuth);
  const dispatch = useAppDispatch();

  const onClose = () => {
    dispatch(setShowModalAuth({ show: false, contentType: modalAuth.contentType }))
  }

  return <>
    <div id="modal-auth" aria-hidden={!modalAuth.show} style={{
      position: 'fixed', inset: 0, zIndex: 80, pointerEvents: modalAuth.show ? 'auto' : 'none',
    }}>
      <div onClick={() => { }} style={{
        position: 'absolute', inset: 0, background: 'rgba(10,37,71,.45)',
        opacity: modalAuth.show ? 1 : 0, transition: 'opacity .3s', backdropFilter: modalAuth.show ? 'blur(3px)' : 'none',
      }} />
      <div className="wit-sheet" ref={panelRef} style={{
        position: 'absolute', left: 0, right: 0, bottom: modalAuth.show ? '50%' : "0px",
        // maxHeight: '88%', 
        maxHeight: '100%',
        display: 'flex', flexDirection: 'column', background: 'var(--color-surface)',
        borderRadius: '24px',
        boxShadow: 'var(--shadow-xl)',
        transform: modalAuth.show ? 'translateY(50%)' : 'translateY(110%)', transition: 'transform .34s cubic-bezier(.22,1,.36,1)',
      }}>

        {modalAuth.contentType === "login" && <LoginDetailsTemplate />}
        {modalAuth.contentType === "signup" && <SignUpDetailsTemplate />}
        {modalAuth.contentType === "forgot-password" && <ForgotPasswordDetailsTemplate />}

      </div>
    </div>
  </>
}