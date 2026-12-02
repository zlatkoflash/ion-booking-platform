"use client";

import ZPicture from "@/components/illustrations/ZPicture";
import picture_source from '@/assets/images/auth-picture-florence-small.jpg';
import Logo from "@/components/headers/Logo";
import Title from "@/components/typography/Title";
import InputsGridForBooking from "@/components/forms/forms-sections/InputsGridForBooking";
import InputText from "@/components/forms/inputs/InputText";
import ButtonDefault from "@/components/buttons/ButtonDefault";
import { startTransition, useState } from "react";
import { getApiData } from "@/utils/api";
import { AuthResponse, ISupabaseUser } from "@/utils/interface-auth";
import { useTranslations } from "next-intl";
import IconText from "@/components/buttons/IconText";
import { createClient } from "@/utils/supabaseClient";
import { useRouter } from "@/translations-engine/routing";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setAuthState, setShowModalAuth } from "@/redux/auth/authSlice";
import { Button, Input } from "@/components-tailwind/shared";
import { IconButton } from "@/components-tailwind/icons";
import { SupabaseClient } from "@supabase/supabase-js";
// import { useRouter } from "next/navigation";


const TryLogin = async (payload: {
  email: string,
  password: string,
  clientSupabase: SupabaseClient;
  modalShow: boolean;
  router: any;
  dispatch: any;
}): Promise<{
  ok: boolean;
  messageType: string;
}> => {
  /*setLoading(true);
  setErrorMessage("");*/

  const resultAfterLogin = await getApiData<{
    ok: boolean;
    message: string;
    resultsLogin: AuthResponse
  }>("/auth-public/login", "POST", {
    email: payload.email,
    password: payload.password
  }, "not-authorize", "application/json");


  console.log("resultAfterLogin:", resultAfterLogin);

  if (!resultAfterLogin.ok) {
    // we do not put here general we will 
    // setErrorMessage(tValidation("general"));
    return { ok: false, messageType: "general" };
    // setErrorMessage(tValidation("wrongCredentials"));
  } else {
    // router.push(`/${locale}/bookings/my-bookings`);
    if (resultAfterLogin.resultsLogin.userDb === null) {
      // setErrorMessage(tValidation("userDoNotExistByEmail"));
      return { ok: false, messageType: "userDoNotExistByEmail" }
    }
    else if (resultAfterLogin.resultsLogin.session === null) {
      // setErrorMessage(tValidation("wrongCredentials"));
      return { ok: false, messageType: "wrongCredentials" }
    }
    else {
      const { data, error } = await payload.clientSupabase.auth.setSession({
        // access_token: result.data.session.access_token,
        access_token: resultAfterLogin.resultsLogin.session.access_token,
        refresh_token: resultAfterLogin.resultsLogin.session.refresh_token,
      })

      console.log("supabase data after login:", data);
      console.log("error after login:", error);

      // await new Promise((resolve) => setTimeout(resolve, 10000));

      if (error === null) {

        /**/
        /**/
        if (
          // modalAuth.show
          payload.modalShow
        ) {
          // close the popup window
          payload.dispatch(setShowModalAuth({
            show: false,
            contentType: "login"
          }));

          payload.router.refresh();
        }
        else {
          // redirect to administrator home page
          // router.push(`/${locale}/bookings/my-bookings`);
          // payload.dispatch(setAuthState(resultAfterLogin.resultsLogin.user as ISupabaseUser));
          if (resultAfterLogin.resultsLogin.user?.user_metadata.role === "administrator") {
            payload.router.push("/Administrator/Home")
          }
          else {
            // payload.router.push("/Client/Home")
            payload.router.push("/")
          }
        }
        return { ok: true, messageType: "success" }
      }
      else {
        // setErrorMessage(tValidation("wrongCredentials"));
        return { ok: false, messageType: "wrongCredentials" }
      }

    }
  }

  // setLoading(false);




}


export default function LoginForm(

) {


  const clientSupabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const tValidation = useTranslations("Validation");
  const tCommon = useTranslations("Common");
  const router = useRouter();

  const dispatch = useAppDispatch();
  const modalAuth = useAppSelector((state) => state.auth.modalAuth);


  const TryToLoginInner = async () => {
    setLoading(true);
    setErrorMessage("");
    const details = await TryLogin({
      clientSupabase: clientSupabase,
      email: email,
      password: password,
      modalShow: modalAuth.show,
      router: router,
      dispatch: dispatch
    });
    setLoading(false);

    if (details.ok !== true) {
      setErrorMessage(tValidation(details.messageType))
    }
  }


  return (
    <>
      <div className="auth-form-section">
        <form action="">

          <div className="heading">
            <Logo type="for-auth" />
          </div>

          <div className="content-wrap">
            <Title headingType="h1" headingStyle="Display-xs-Medium" color="--color-text-fg">{tCommon("log_in")}</Title>

            <InputsGridForBooking>
              <InputText
                id=""
                label={tCommon("email_address")}
                type="email"
                name=""
                value={email}
                className="w-100"
                placeholder={tCommon("subscribtionForm.inputPlaceholder")}
                showLabelIconText={true}
                labelIconType="mail"
                onChange={(e) => setEmail(e.target.value)} />
              <InputText
                id=""
                label={tCommon("password")}
                type="password"
                name=""
                value={password}
                className="w-100"
                placeholder={tCommon("enter_your_password")}
                showLabelIconText={true}
                labelIconType="key-outline"
                onChange={(e) => setPassword(e.target.value)} />


              <div className="auth-form-bottom-question">
                <Title headingType="a" headingStyle="Text-xs-Regular" color="--color-text-fg-subtle" href="/user/auth/forgot-password" className="" onClick={(e) => {
                  if (modalAuth.show) {
                    e.preventDefault();
                    dispatch(setShowModalAuth({
                      show: true,
                      contentType: "forgot-password"
                    }));
                  }
                }}>{tCommon("forgot_password")}</Title>
              </div>

            </InputsGridForBooking>

            <div className="auth-form-footer">
              <ButtonDefault label={tCommon('log_in')} loading={loading} onClick={() => {
                // TryLogin();
                TryToLoginInner()
              }} />



              {errorMessage != "" &&
                <IconText type="icon-text-alert" iconType="info-circle-outline" variation="danger" fullWidthCentered={true} text={errorMessage} />
              }

              <div className="question-link">
                <Title headingType="p" headingStyle="Text-sm-Regular" color="--color-text-fg-subtle">{tCommon("dont_have_an_account")}? </Title>
                <Title headingType="a" headingStyle="Text-sm-Medium" color="--color-text-fg-subtle" href="/user/auth/signup" onClick={(e) => {
                  if (modalAuth.show === true) {
                    e.preventDefault();
                    dispatch(setShowModalAuth({
                      show: true,
                      contentType: "signup"
                    }));
                  }
                }}>{tCommon("sign_up")}</Title>
              </div>
            </div>
          </div>




        </form>
        <div className="right-content">
          <ZPicture pictureUrl={picture_source.src} type="for-auth-form" alt="WALKS IN TOWN - AUTH" />
        </div>
      </div>
    </>
  );
}


export function LoginDetailsTemplate() {

  const tValidation = useTranslations("Validation");
  const tCommon = useTranslations("Common");
  const modalAuth = useAppSelector((state) => state.auth.modalAuth);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const clientSupabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const onClose = () => {
    dispatch(setShowModalAuth({
      show: false,
      contentType: modalAuth.contentType
    }));
  }

  const TryToLoginLocal = async () => {
    setLoading(true)
    setErrorMessage("")
    const details = await TryLogin({
      email: email,
      password: password,
      clientSupabase: clientSupabase,
      dispatch: dispatch,
      modalShow: modalAuth.show,
      router: router
    });

    setLoading(false)
    if (details.ok !== true) {
      setErrorMessage(tValidation(details.messageType))
    }
    else {

    }
  }

  return <>
    <div style={{ flex: 'none', padding: '12px 20px 0' }}>
      {
        // <SheetGrip onClose={onClose} sheetRef={panelRef} />
      }
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>{/*
          (() => {
            if (modalAuth.contentType === "login") {
              return "Login";
            }
            if (modalAuth.contentType === "signup") {
              return "Sign Up";
            }
            if (modalAuth.contentType === "forgot-password") {
              return "Forgot Password";
            }
            return "Undefined";
          })()
        */}
          Login
        </h3>
        <IconButton icon="x" label="Close" size="sm" variant="ghost" onClick={onClose} />
      </div>
    </div>

    {
      //  email: {email} password: {password}
    }

    <div onKeyDown={e => { }} style={{ overflowY: 'auto', overflowX: 'hidden', padding: '0 20px 8px', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>

      <form style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 8 }}>

        <Input
          label={tCommon("email_address")}
          placeholder={tCommon("subscribtionForm.inputPlaceholder")}
          type="email"
          icon="mail"
          onChange={(e: any) => setEmail(e.target.value)}
        />
        <Input
          label={tCommon("password")}
          placeholder={tCommon("enter_your_password")}
          type="password"
          // icon="password"
          onChange={(e: any) => setPassword(e.target.value)}
        />

        <p className="text-end" style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}><a onClick={(e) => {
          // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy' })
          e.preventDefault();
          dispatch(setShowModalAuth({
            show: true,
            contentType: "forgot-password"
          }));
        }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>{tCommon("forgot_password")}</a>.</p>

      </form>
    </div>


    <div style={{ flex: 'none', padding: '10px 20px calc(20px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--color-border)' }}>
      {
        /*<div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', marginBottom: 8 }}>
        Here some description
      </div>*/
      }
      <Button variant="accent" size="lg" fullWidth rightIcon="arrow-right" type="submit" loading={loading} onClick={() => { TryToLoginLocal() }}>
        {tCommon('log_in')}
      </Button>

      {
        errorMessage !== "" && <p className="text-center text-red-600" style={{ fontSize: 11.5, lineHeight: 1.5, margin: 0, marginTop: 8 }}>{errorMessage}</p>
      }

      <p className="text-center" style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}>{tCommon("dont_have_an_account")}? <a onClick={(e) => {
        // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy' })
        e.preventDefault();
        dispatch(setShowModalAuth({
          show: true,
          contentType: "signup"
        }));
      }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>{tCommon("sign_up")}</a>.</p>


    </div>
  </>
}