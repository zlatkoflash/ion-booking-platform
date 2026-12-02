"use client";

import ButtonDefault from "@/components/buttons/ButtonDefault";
import InputsGridForBooking from "@/components/forms/forms-sections/InputsGridForBooking";
import InputText from "@/components/forms/inputs/InputText";
import ZPicture from "@/components/illustrations/ZPicture";
import Title from "@/components/typography/Title";
import picture_source from '@/assets/images/auth-picture-florence-small.jpg';
import Logo from "@/components/headers/Logo";
import { useState } from "react";
import { getApiData } from "@/utils/api";
import IconText from "@/components/buttons/IconText";
import { useLocale, useTranslations } from "next-intl";
import X6Inputs, { X6InputsTemplate } from "@/components/forms/inputs/X6Inputs";
import { AuthResponse, ISupabaseUser } from "@/utils/interface-auth";
import { createClient } from "@/utils/supabaseClient";
import { useRouter } from "@/translations-engine/routing";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setAuthState, setShowModalAuth } from "@/redux/auth/authSlice";
import { Button, Input } from "@/components-tailwind/shared";
import { IconButton } from "@/components-tailwind/icons";
import { SupabaseClient } from "@supabase/supabase-js";


const InitSignup = async (payload: {
  password: string;
  repeatPassword: string;
  email: string;
  language: string;
}): Promise<{
  ok: boolean,
  messageType: string;
  token?: string;
}> => {



  console.log("payload::::", payload);

  // setErrorMessage("")
  if (payload.email === "" || payload.password === "" || payload.repeatPassword === "") {
    // setErrorMessage("Please fill in all the fields");
    return { ok: false, messageType: "emptyFields" };
  }
  if (payload.password != payload.repeatPassword) {
    // setErrorMessage("Passwords do not match");
    return { ok: false, messageType: "passwordsDoNotMatch" };
  }

  // setLoading(true);
  // const results = await getApiData("/")
  const results = await getApiData<{
    ok: boolean,
    message: string,
    initSetup: {
      ok: boolean,
      message: string,
      errorType: "-" | "userExists" | "invalidEmail" | "passwordNotValid" | "general",
      errorType2: string,
      token: string
    }
  }>("/auth-public/init-signup", "POST", {
    email: payload.email,
    password: payload.password,
    language: payload.language
  }, "not-authorize", "application/json");

  if (!results.ok) {
    // setErrorMessage(tValidation("general"));
    return { ok: false, messageType: "general" }
  }
  else if (results.initSetup.errorType === "invalidEmail") {
    // setErrorMessage(tValidation("emailNotValid"));
    return { ok: false, messageType: "invalidEmail" }
  }
  else if (results.initSetup.errorType === "passwordNotValid") {
    // setErrorMessage(tValidation("passwordNotValid"));
    return { ok: false, messageType: "passwordNotValid" }
  }
  else if (results.initSetup.errorType === "userExists") {
    // setErrorMessage(tValidation("userExists"));
    return { ok: false, messageType: "userExists" }
  } else {
    // here need the code for showing the x6 numbers
    // setShowX6CodeValidation(true);
    // setToken(results.initSetup.token);

    return { ok: true, messageType: "ok", token: results.initSetup.token }
  }

  // setLoading(false);
}


const TryFinalySignup = async (code: string, payload: {
  email: string,
  password: string,
  token: string,
  language: string,
  dispatch: any,
  clientSupabase: SupabaseClient,
  router: any,
  modalAuth: any,
  tValidation: any,
  tCommon: any
}): Promise<{
  ok: boolean,
  messageType: string;
}> => {



  const signupResult = await getApiData<{
    ok: boolean,
    message: string,
    resultsSignup: {
      ok: boolean,
      message: string,
      authResponse: AuthResponse
    }
  }>("/auth-public/signup", "POST", {
    email: payload.email,
    // email: "zlatkoflashccc666@gmail.com",
    password: payload.password,
    token: payload.token,
    code: code,
    language: payload.language,
    full_name: "" // this should come from the form
  }, "not-authorize", "application/json");

  console.log("signupResult:", signupResult);

  if (!signupResult.ok) {
    // setErrorMessage(tValidation("general"));
    return {
      ok: false,
      messageType: "general"
    }
  }
  else if (!signupResult.resultsSignup.ok) {
    // setErrorMessage(tValidation("invalidToken"));
    return {
      ok: false,
      messageType: "invalidToken"
    }
  }
  else if (signupResult.resultsSignup.authResponse.session === null) {
    // setErrorMessage(tValidation("wrongCredentials_afterSignup"));
    return {
      ok: false,
      messageType: "wrongCredentials_afterSignup"
    }
  }
  else {
    const { data, error } = await payload.clientSupabase.auth.setSession({
      // access_token: result.data.session.access_token,
      access_token: signupResult.resultsSignup.authResponse.session.access_token,
      refresh_token: signupResult.resultsSignup.authResponse.session.refresh_token,
    });

    // payload.dispatch(setAuthState(signupResult.resultsSignup.authResponse.user as ISupabaseUser));
    console.log("dispatch the new user is happening inside the event: supabase.auth.onAuthStateChange((event, session) => {");
    console.log("supabase data after login:", data);
    console.log("error after login:", error);


    if (error === null) {

      if (payload.modalAuth.show) {
        // close the popup window
        payload.dispatch(setShowModalAuth({
          show: false,
          contentType: "signup"
        }));

        payload.router.refresh()
      }
      else {
        // redirect to administrator home page
        // redirect to administrator home page
        // router.push(`/${locale}/bookings/my-bookings`);
        if (signupResult.resultsSignup.authResponse.user?.user_metadata.role === "administrator") {
          payload.router.push("/Administrator/Home")
        }
        else {
          payload.router.push("/")
        }
      }
    }
    else {
      //setErrorMessage(tValidation("wrongCredentials"));
      return {
        ok: false,
        messageType: "wrongCredentials"
      }
    }

    return {
      ok: true,
      messageType: "ok"
    }

  }
}


export default function SignupForm(

) {


  const clientSupabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showX6CodeValidation, setShowX6CodeValidation] = useState(false);

  const [token, setToken] = useState("");

  const tValidation = useTranslations("Validation");
  const tCommon = useTranslations("Common");

  const dispatch = useAppDispatch();
  const stateModal = useAppSelector((state) => state.auth.modalAuth);

  const locale = useLocale();

  const router = useRouter();
  // tValidation("")

  const InitSignup_Do = async () => {
    setErrorMessage("")
    setLoading(false)
    const details = await InitSignup({
      email: email,
      password: password,
      repeatPassword: repeatPassword,
      language: locale
    });

    if (details.ok !== true) {
      setErrorMessage(tValidation(details.messageType));
    } else {
      setToken(details.token || "");
      setShowX6CodeValidation(true);
    }

    setLoading(false);

  }


  const TryFinalySignup_DO = async (code: string) => {
    setLoading(true);
    setErrorMessage("");
    const details = await TryFinalySignup(code, {
      email: email,
      password: password,
      token: token,
      language: locale,
      dispatch: dispatch,
      clientSupabase: clientSupabase,
      router: router,
      modalAuth: stateModal,
      tValidation: tValidation,
      tCommon: tCommon
    });

    if (!details.ok) {
      setErrorMessage(tValidation(details.messageType));
    }

    setLoading(false);
  }


  return (
    <>
      <div className="auth-form-section">
        <form action="">

          <div className="heading">
            <Logo type="for-auth" />
          </div>

          <div className="content-wrap">
            <Title headingType="h1" headingStyle="Display-xs-Medium" color="--color-text-fg">{tCommon("sign_up")}</Title>


            <InputsGridForBooking>


              {
                !showX6CodeValidation && <>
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
                    onChange={(e) => {
                      setEmail(e.target.value);
                    }} />
                  <InputText
                    id=""
                    label={tCommon("password")}
                    name=""
                    type="password"
                    value={password}
                    className="w-100"
                    placeholder={tCommon("enter_your_password")}
                    showLabelIconText={true}
                    labelIconType="key-outline"
                    onChange={(e) => {
                      setPassword(e.target.value);
                    }} />
                  <InputText
                    id=""
                    label={tCommon("repeat_password")}
                    name=""
                    type="password"
                    value={repeatPassword}
                    className="w-100"
                    placeholder={tCommon("enter_your_repeat_password")}
                    showLabelIconText={true}
                    labelIconType="key-outline"
                    onChange={(e) => {
                      setRepeatPassword(e.target.value);
                    }} />
                </>
              }


              {
                showX6CodeValidation && <>
                  <Title headingType="h2" headingStyle="Text-md-Medium" className="w-100">{tCommon('complete_your_registration')}</Title>
                  <Title headingType="p" headingStyle="Text-sm-Regular" className="w-100">{tCommon("we_sent_a_6_digit_activation_code_to")} <br />
                    <strong className="text-dark">{email}</strong>.
                    {tCommon("please_enter_it_below_to_complete_your_registration")}</Title>
                  <X6Inputs
                    disabled={loading}
                    onComplete={(codeString: string, codeArray: string[]) => {
                      console.log("codeString:", codeString);
                      console.log("codeArray:", codeArray);
                      // TryFinalySignup(codeString);
                      TryFinalySignup_DO(codeString)
                    }}
                  />
                </>
              }

              {
                /*<div className="auth-form-bottom-question">
                <Title headingType="a" headingStyle="Text-xs-Regular" color="--color-text-fg-subtle" href="/user/auth/forgot-password" className="">Forgot Password?</Title>
              </div>*/
              }

            </InputsGridForBooking>

            <div className="auth-form-footer">

              {
                !showX6CodeValidation && <ButtonDefault label={tCommon('sign_up')} loading={loading} onClick={() => {
                  // InitSignup()
                  InitSignup_Do()
                }} />
              }

              {
                showX6CodeValidation && <ButtonDefault variant="outline-primary" label="Go back" loading={loading} onClick={() => {
                  setShowX6CodeValidation(false);
                }} />
              }

              {errorMessage != "" &&
                <IconText type="icon-text-alert" iconType="info-circle-outline" variation="danger" fullWidthCentered={true} text={errorMessage} />
              }

              <div className="question-link">
                <Title headingType="p" headingStyle="Text-sm-Regular" color="--color-text-fg-subtle">{tCommon('do_have_an_account')} </Title>
                <Title headingType="a" headingStyle="Text-sm-Medium" color="--color-text-fg-subtle" href="/user/auth/login" onClick={(e) => {
                  if (stateModal.show === true) {
                    e.preventDefault();
                    dispatch(setShowModalAuth({
                      show: true,
                      contentType: "login"
                    }));
                  }
                }}>{tCommon('log_in')}</Title>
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


export function SignUpDetailsTemplate() {

  const tValidation = useTranslations("Validation");
  const tCommon = useTranslations("Common");
  const modalAuth = useAppSelector((state) => state.auth.modalAuth);
  const dispatch = useAppDispatch();


  const clientSupabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showX6CodeValidation, setShowX6CodeValidation] = useState(false);

  const [token, setToken] = useState("");
  const stateModal = useAppSelector((state) => state.auth.modalAuth);

  const [codeStringForSignup, setCodeStringForSignup] = useState("");

  const locale = useLocale();

  const router = useRouter();

  const onClose = () => {
    dispatch(setShowModalAuth({
      show: false,
      contentType: modalAuth.contentType
    }));
  }

  const InitSignup_Do = async () => {
    setErrorMessage("")
    setLoading(true)
    const details = await InitSignup({
      email: email,
      password: password,
      repeatPassword: repeatPassword,
      language: locale
    });

    console.log("details:::", details);

    if (details.ok !== true) {
      setErrorMessage(tValidation(details.messageType));
    } else {
      setToken(details.token || "");
      setShowX6CodeValidation(true);
    }

    setLoading(false);

  }


  const TryFinalySignup_DO = async (code: string) => {
    setLoading(true);
    setErrorMessage("");
    const details = await TryFinalySignup(code, {
      email: email,
      password: password,
      token: token,
      language: locale,
      dispatch: dispatch,
      clientSupabase: clientSupabase,
      router: router,
      modalAuth: stateModal,
      tValidation: tValidation,
      tCommon: tCommon
    });

    console.log("details:::", details);
    if (!details.ok) {
      setErrorMessage(tValidation(details.messageType));
      // setShowX6CodeValidation(false);
    }

    setLoading(false);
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
          Sign Up
        </h3>
        <IconButton icon="x" label="Close" size="sm" variant="ghost" onClick={onClose} />
      </div>
    </div>


    <div onKeyDown={e => { }} style={{ overflowY: 'auto', overflowX: 'hidden', padding: '0 20px 8px', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>

      <form style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 8 }}>

        {
          !showX6CodeValidation && <>
            <Input
              label={tCommon("email_address")}
              icon="mail"
              placeholder={tCommon("subscribtionForm.inputPlaceholder")} onChange={(e: any) => setEmail(e.target.value)} />
            <Input label={tCommon("password")}
              placeholder={tCommon("enter_your_password")}
              type="password"
              onChange={(e: any) => setPassword(e.target.value)} />
            <Input
              label={tCommon("repeat_password")}
              placeholder={tCommon("enter_your_repeat_password")}
              type="password"
              // icon="password"
              onChange={(e: any) => setRepeatPassword(e.target.value)}
            />
          </>
        }
        {
          showX6CodeValidation && <>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 3 }}>
              {tCommon('complete_your_registration')}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--color-text-subtle)', marginTop: 3 }}>
              {tCommon("we_sent_a_6_digit_activation_code_to")} <br />
              <strong className="text-dark">{email}</strong>.
              {tCommon("please_enter_it_below_to_complete_your_registration")}
            </div>
            <X6InputsTemplate
              disabled={loading}
              onComplete={(codeString: string, codeArray: string[]) => {
                console.log("codeString:", codeString);
                console.log("codeArray:", codeArray);
                // TryFinalySignup(codeString);
                setCodeStringForSignup(codeString)
                TryFinalySignup_DO(codeString)
              }}
            />


            <p style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}>You do have another account? <a onClick={(e) => {
              // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy' })
              e.preventDefault();

              setShowX6CodeValidation(false);

            }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>Go back</a>.</p>

          </>
        }



      </form>
    </div>


    <div style={{ flex: 'none', padding: '10px 20px calc(20px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--color-border)' }}>

      {
        /*<div style={{ fontSize: 12.5, color: 'var(--color-text-subtle)', marginBottom: 8 }}>
        Here some description
      </div>*/
      }

      <Button
        variant="accent"
        size="lg"
        loading={loading}
        fullWidth rightIcon="arrow-right" type="button" onClick={() => {

          if (!showX6CodeValidation) {
            InitSignup_Do()
          }
          else {
            TryFinalySignup_DO(codeStringForSignup);
          }

        }}>{tCommon('sign_up')}</Button>

      {
        errorMessage !== "" && <p className="text-center text-red-600" style={{ fontSize: 11.5, lineHeight: 1.5, margin: 0, marginTop: 8 }}>{errorMessage}</p>
      }

      <p className="text-center" style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}>{tCommon('do_have_an_account')} <a onClick={(e) => {
        // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy' })
        e.preventDefault();

        dispatch(setShowModalAuth({
          show: true,
          contentType: "login"
        }));

      }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>{tCommon('log_in')}</a>.</p>

    </div>
  </>
}