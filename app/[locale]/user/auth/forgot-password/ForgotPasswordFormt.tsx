"use client";

import ZPicture from "@/components/illustrations/ZPicture";
import picture_source from '@/assets/images/auth-picture-florence-small.jpg';
import Logo from "@/components/headers/Logo";
import Title from "@/components/typography/Title";
import InputsGridForBooking from "@/components/forms/forms-sections/InputsGridForBooking";
import InputText from "@/components/forms/inputs/InputText";
import ButtonDefault from "@/components/buttons/ButtonDefault";
import { useState } from "react";
import { getApiData } from "@/utils/api";
import { AuthResponse, ISupabaseUser } from "@/utils/interface-auth";
import { useLocale, useTranslations } from "next-intl";
import IconText from "@/components/buttons/IconText";
import { createClient } from "@/utils/supabaseClient";
import { useRouter } from "@/translations-engine/routing";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setAuthState, setShowModalAuth } from "@/redux/auth/authSlice";
import X6Inputs, { X6InputsTemplate } from "@/components/forms/inputs/X6Inputs";
import { Button, Input } from "@/components-tailwind/shared";
import { IconButton } from "@/components-tailwind/icons";
// import { useRouter } from "next/navigation";


const SendCodeForResettingPassword = async (payload: {
  email: string,
  locale: string
}): Promise<{
  ok: boolean;
  messageType: string;
  token?: string;
}> => {
  // setLoading(true);
  // setErrorMessage("");
  const result = await getApiData<{
    ok: boolean;
    message: string;
    details: {
      ok: boolean;
      message: string;
      errorType: "invalidEmail" | "userDoNotExist";
      otherDetails: string;
      token: string;
    };
  }>("/auth-public/send-code-for-resetting-password", "POST", {
    email: payload.email,
    locale: payload.locale
  }, "not-authorize", "application/json");

  console.log("result:", result);
  if (!result.ok) {
    // setStateForm("enter-code");
    // setErrorMessage(tValidation("general"))
    return {
      ok: false,
      messageType: "general"
    }
  }
  else if (!result.details.ok) {
    if (result.details.errorType === "invalidEmail") {
      // setErrorMessage(tValidation("emailNotValid"));
      return {
        ok: false,
        messageType: "invalidEmail"
      }
    }
    else if (result.details.errorType === "userDoNotExist") {
      // setErrorMessage(tValidation("userDoNotExistByEmail"));
      return {
        ok: false,
        messageType: "userDoNotExist"
      }
    }
    else {
      // setErrorMessage(tValidation("general"));
      return {
        ok: false,
        messageType: "general"
      }
    }
  }
  else {
    // setErrorMessage(tValidation("general"));
    // setActiveToken(result.details.token);
    // setStateForm("enter-code");
    return {
      ok: true,
      messageType: "ok",
      token: result.details.token
    }
  }
  // setLoading(false);
}

const CheckTheCode = async (codeString: string, codeArray: string[], payload: {
  activeToken: string;
  email: string;
  locale: string;
}): Promise<{
  ok: boolean;
  messageType: string;
  // token?: string;
}> => {
  // setLoading(true);
  // setErrorMessage("");
  const result = await getApiData<{
    ok: boolean;
    message: string;
    details: {
      ok: boolean;
      message: string;
      errorType: "invalidEmail" | "invalidToken";
      otherDetails: string;
      token: string;
    };
  }>("/auth-public/check-the-code-for-resetting-password", "POST", {
    token: payload.activeToken,
    code: codeString,
    email: payload.email
  }, "not-authorize", "application/json");


  console.log("result:", result);
  if (!result.ok) {
    // setStateForm("enter-code");
    // setErrorMessage(tValidation("general"))
    return {
      ok: false,
      messageType: "general"
    }
  }
  else if (!result.details.ok) {
    if (result.details.errorType === "invalidEmail") {
      // setErrorMessage(tValidation("emailNotValid"));
      return {
        ok: false,
        messageType: "invalidEmail"
      }
    }
    else if (result.details.errorType === "invalidToken") {
      // setErrorMessage(tValidation("invalidToken"));
      return {
        ok: false,
        messageType: "invalidToken"
      }
    }
    else {
      // setErrorMessage(tValidation("general"));
      return {
        ok: false,
        messageType: "general"
      }
    }
  }
  else {
    // setErrorMessage(tValidation("general"));
    // setActiveToken(result.details.token);
    // setStateForm("set-passwords");
    return {
      ok: true,
      messageType: "ok"
    }
  }
}


const UpdatePasswordFinally = async (payload: {
  token: string;
  password: string;
  passwordRepeat: string;
  email: string;
  language: string;
}): Promise<{
  ok: boolean;
  messageType: string;
}> => {
  // setLoading(true);
  // setErrorMessage("");

  if (payload.password !== payload.passwordRepeat) {
    // setErrorMessage(tValidation("passwordsNotMatch"));
    // setLoading(false);
    return {
      ok: false,
      messageType: "passwordsNotMatch"
    }
  }

  const result = await getApiData<{
    ok: boolean;
    message: string;
    details: {
      ok: boolean;
      message: string;
      errorType: "invalidEmail" | "invalidToken" | "passwordNotValid" | "userDoNotExist" | "invalidPassword" | "userDoNotExist" | "errorUpdatingPassword";
      otherDetails: string;
      token: string;
      passwordErrorDetails: {
        errorType: "weak_length" | "weak_uppercase" | "weak_lowercase" | "no_special" | "no_number" | "ok";
        message: string;
      }
    };
  }>("/auth-public/change-password", "POST", {
    token: payload.token,
    password: payload.password,
    passwordRepeat: payload.passwordRepeat,
    email: payload.email,
    language: payload.language
  }, "not-authorize", "application/json");

  console.log("result:", result);
  if (!result.ok) {
    // setStateForm("enter-code");
    // setErrorMessage(tValidation("general"))
    return {
      ok: false,
      messageType: "general"
    }
  }
  else if (!result.details.ok) {
    if (result.details.errorType === "invalidEmail") {
      // setErrorMessage(tValidation("emailNotValid"));
      return {
        ok: false,
        messageType: "invalidEmail"
      }
    }
    else if (result.details.errorType === "invalidToken") {
      // setErrorMessage(tValidation("invalidToken"));
      return {
        ok: false,
        messageType: "invalidToken"
      }
    }
    else if (result.details.errorType === 'invalidPassword') {
      // setErrorMessage(tValidation('passwordNotValid'));
      return {
        ok: false,
        messageType: "passwordNotValid"
      }
    }
    else if (result.details.errorType === "userDoNotExist") {
      // setErrorMessage(tValidation("userDoNotExistByEmail"));
      return {
        ok: false,
        messageType: "userDoNotExist"
      }
    }
    else if (result.details.errorType === "errorUpdatingPassword") {
      // setErrorMessage(tValidation("theServerCanNotUpdateYourPassword"));
      return {
        ok: false,
        messageType: "theServerCanNotUpdateYourPassword"
      }
    }
    else {
      // setErrorMessage(tValidation("general"));
      return {
        ok: false,
        messageType: "general"
      }
    }
  }
  else {
    // setErrorMessage(tValidation("general"));
    // setActiveToken(result.details.token);
    // router.push(`/${}`);
    // setStateForm("set-passwords");
    // here finally redirect to login page

    return {
      ok: true,
      messageType: "ok"
    }
  }
}

export default function ForgotPasswordForm() {


  const clientSupabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const tValidation = useTranslations("Validation");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();

  const dispatch = useAppDispatch();
  const modalAuth = useAppSelector((state) => state.auth.modalAuth);

  const [stateForm, setStateForm] = useState<"enter-email" | "enter-code" | "set-passwords" | "finished">("enter-email");

  const [activeToken, setActiveToken] = useState<string>("");


  const SendCodeForResettingPassword_do = async () => {

    setLoading(true)

    const details = await SendCodeForResettingPassword({
      email,
      locale
    })

    if (!details.ok) {
      setErrorMessage(tValidation(details.messageType))
    }
    else {
      setActiveToken(details.token as string);
      setStateForm("enter-code");
    }
    setLoading(false)

  }


  const CheckTheCode_do = async (codeString: string, codeArray: string[]) => {

    setLoading(true)
    setErrorMessage("")

    const details = await CheckTheCode(
      codeString,
      codeArray,
      {
        activeToken: activeToken,
        email,
        locale
      }
    );

    if (details.ok === true) {
      setStateForm("set-passwords");
    }
    else {
      setErrorMessage(tValidation(details.messageType))
    }

    setLoading(false)
  }




  const UpdatePasswordFinally_do = async () => {
    setLoading(true)
    setErrorMessage("")

    const details = await UpdatePasswordFinally({
      email: email,
      language: locale,
      password: password,
      passwordRepeat: passwordRepeat,
      token: activeToken
    });

    if (details.ok === true) {
      setStateForm("finished")
    }
    else {
      setErrorMessage(tValidation(details.messageType))
    }

    setLoading(false)
  }

  return (
    <>
      <div className="auth-form-section">
        <form action="">

          <div className="heading">
            <Logo type="for-auth" />
          </div>

          <div className="content-wrap">

            <div className="heading-content">

              {
                stateForm === "set-passwords" ?
                  <Title headingType="h1" headingStyle="Display-xs-Medium" color="--color-text-fg">{tCommon('set_new_password')}</Title>
                  :
                  <Title headingType="h1" headingStyle="Display-xs-Medium" color="--color-text-fg">{
                    stateForm === "finished" ? tCommon("password_reset") : tCommon('forgot_password')
                  }</Title>
              }
              {
                stateForm === "enter-email" && <Title headingType="p" headingStyle="Text-md-Regular" color="--color-text-fg-subtle">
                  {tCommon("no_problem_just_pop_your_email_below_and_well_help_you_reset_that_password")}
                </Title>
              }
            </div>

            <InputsGridForBooking>


              {
                stateForm === "finished" && <Title headingType="p" headingStyle="Text-md-Regular" color="--color-text-fg-subtle" className="w-100 text-center">
                  {tCommon("your_password_has_been_reset_successfully_you_can_now_log_in_with_your_new_password")}
                </Title>
              }

              {
                stateForm === "enter-email" && <InputText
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
              }

              {
                stateForm === "set-passwords" && <>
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
                  <InputText
                    id=""
                    label={tCommon("confirm_password")}
                    type="password"
                    name=""
                    value={passwordRepeat}
                    className="w-100"
                    placeholder={tCommon("confirm_your_password")}
                    showLabelIconText={true}
                    labelIconType="key-outline"
                    onChange={(e) => setPasswordRepeat(e.target.value)} />
                </>
              }

              {
                stateForm === "enter-code" && <>
                  <Title headingType="h2" headingStyle="Text-md-Medium" className="w-100">{tCommon("complete_your_request")}</Title>
                  <Title headingType="p" headingStyle="Text-sm-Regular" className="w-100">{tCommon("we_sent_a_6_digit_activation_code_to")} <br />
                    <strong className="text-dark">{email}</strong>.
                    {tCommon("please_enter_it_below_to_continue")}</Title>
                  <X6Inputs
                    disabled={loading}
                    onComplete={(codeString: string, codeArray: string[]) => {
                      console.log("codeString:", codeString);
                      console.log("codeArray:", codeArray);
                      // CheckTheCode(codeString, codeArray);
                      CheckTheCode_do(codeString, codeArray)
                    }}
                  />
                </>
              }



            </InputsGridForBooking>

            <div className="auth-form-footer">

              {
                stateForm === "enter-email" && <ButtonDefault label={tCommon("continue")} loading={loading} onClick={() => {
                  // SendCodeForResettingPassword()
                  SendCodeForResettingPassword_do()
                }} />
              }
              {
                stateForm === "set-passwords" && <ButtonDefault label={tCommon("update_password")} loading={loading} onClick={() => {
                  // UpdatePasswordFinally()
                  UpdatePasswordFinally_do()
                }} />
              }
              {
                stateForm === "finished" && <ButtonDefault label={tCommon("log_in")} loading={loading} link="/user/auth/login" onClick={(e) => {

                  if (modalAuth.show === true) {
                    e.preventDefault();
                    dispatch(setShowModalAuth({
                      show: true,
                      contentType: "login"
                    }));
                  }
                }} />
              }

              {errorMessage != "" &&
                <IconText type="icon-text-alert" iconType="info-circle-outline" variation="danger" fullWidthCentered={true} text={errorMessage} />
              }

              <div className="question-link">
                <Title headingType="p" headingStyle="Text-sm-Regular" color="--color-text-fg-subtle">{tCommon("already_have_an_account")} </Title>
                <Title headingType="a" headingStyle="Text-sm-Medium" color="--color-text-fg-subtle" href="/user/auth/login" onClick={(e) => {
                  if (modalAuth.show === true) {
                    e.preventDefault();
                    dispatch(setShowModalAuth({
                      show: true,
                      contentType: "login"
                    }));
                  }
                }}>{tCommon("log_in")} </Title>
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


export function ForgotPasswordDetailsTemplate() {
  const tValidation = useTranslations("Validation");
  const tCommon = useTranslations("Common");
  const modalAuth = useAppSelector((state) => state.auth.modalAuth);
  const dispatch = useAppDispatch();



  const clientSupabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const locale = useLocale();
  const router = useRouter();

  const [stateForm, setStateForm] = useState<"enter-email" | "enter-code" | "set-passwords" | "finished">("enter-email");

  const [activeToken, setActiveToken] = useState<string>("");


  const SendCodeForResettingPassword_do = async () => {

    setLoading(true)

    const details = await SendCodeForResettingPassword({
      email,
      locale
    })

    if (!details.ok) {
      setErrorMessage(tValidation(details.messageType))
    }
    else {
      setActiveToken(details.token as string);
      setStateForm("enter-code");
    }
    setLoading(false)

  }


  const CheckTheCode_do = async (codeString: string, codeArray: string[]) => {

    setLoading(true)
    setErrorMessage("")

    const details = await CheckTheCode(
      codeString,
      codeArray,
      {
        activeToken: activeToken,
        email,
        locale
      }
    );

    if (details.ok === true) {
      setStateForm("set-passwords");
    }
    else {
      setErrorMessage(tValidation(details.messageType))
    }

    setLoading(false)
  }




  const UpdatePasswordFinally_do = async () => {
    setLoading(true)
    setErrorMessage("")

    const details = await UpdatePasswordFinally({
      email: email,
      language: locale,
      password: password,
      passwordRepeat: passwordRepeat,
      token: activeToken
    });

    if (details.ok === true) {
      setStateForm("finished")
    }
    else {
      setErrorMessage(tValidation(details.messageType))
    }

    setLoading(false)
  }


  const onClose = () => {
    dispatch(setShowModalAuth({
      show: false,
      contentType: modalAuth.contentType
    }));
  }

  return <>
    <div style={{ flex: 'none', padding: '12px 20px 0' }}>
      {
        // <SheetGrip onClose={onClose} sheetRef={panelRef} />
      }
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>
          {
            stateForm === "set-passwords" ?
              tCommon('set_new_password') :
              (
                stateForm === "finished" ? tCommon("password_reset") : tCommon('forgot_password')
              )
          }
        </h3>
        <IconButton icon="x" label="Close" size="sm" variant="ghost" onClick={onClose} />
      </div>
    </div>


    <div onKeyDown={e => { }} style={{ overflowY: 'auto', overflowX: 'hidden', padding: '0 20px 8px', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>

      <form style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 8 }}>


        {
          stateForm === "enter-email" && <>
            <p style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}>
              {tCommon("no_problem_just_pop_your_email_below_and_well_help_you_reset_that_password")}
            </p>
          </>
        }


        {
          stateForm === "enter-email" && <>

            <Input label={tCommon("email_address")} placeholder={tCommon("subscribtionForm.inputPlaceholder")} type="email" icon="mail" onChange={(e: any) => {
              setEmail(e.target.value)
            }} />
          </>
        }

        {
          /*<Input label="Anything we should know?" placeholder="Mobility, little ones, surprises to keep — optional" />
        <Input label="Anything we should know?" placeholder="Mobility, little ones, surprises to keep — optional" />*/
        }

        {
          stateForm === "set-passwords" && <>
            <Input
              id=""
              label={tCommon("password")}
              type="password"
              name=""
              value={password}
              className="w-100"
              placeholder={tCommon("enter_your_password")}
              showLabelIconText={true}
              labelIconType="key-outline"
              onChange={(e: any) => setPassword(e.target.value)} />
            <Input
              id=""
              label={tCommon("confirm_password")}
              type="password"
              name=""
              value={passwordRepeat}
              className="w-100"
              placeholder={tCommon("confirm_your_password")}
              showLabelIconText={true}
              labelIconType="key-outline"
              onChange={(e: any) => setPasswordRepeat(e.target.value)} />
          </>
        }

        {
          stateForm === "enter-code" && <>
            <p style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}>
              {tCommon("complete_your_request")}
            </p>
            <p style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}>
              {tCommon("we_sent_a_6_digit_activation_code_to")} <br />
              <strong className="text-dark">{email}</strong>.
              {tCommon("please_enter_it_below_to_continue")}
            </p>

            <X6InputsTemplate
              disabled={loading}
              onComplete={(codeString: string, codeArray: string[]) => {
                console.log("codeString:", codeString);
                console.log("codeArray:", codeArray);
                CheckTheCode_do(codeString, codeArray);
              }}
            />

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
      {
        // <Button variant="accent" size="lg" fullWidth rightIcon="arrow-right" type="submit">Log in</Button>
      }

      {
        stateForm === "enter-email" && <Button variant="accent" size="lg" fullWidth loading={loading} onClick={() => {
          SendCodeForResettingPassword_do()
        }} >{tCommon("continue")}</Button>
      }
      {
        stateForm === "set-passwords" && <Button variant="accent" size="lg" fullWidth loading={loading} onClick={() => {
          // UpdatePasswordFinally()
          UpdatePasswordFinally_do()
        }} >{tCommon("update_password")}</Button>
      }
      {
        stateForm === "finished" && <Button variant="accent" size="lg" fullWidth loading={loading} onClick={(e) => {

          if (modalAuth.show === true) {
            e.preventDefault();
            dispatch(setShowModalAuth({
              show: true,
              contentType: "login"
            }));
          }
        }} >{tCommon("log_in")}</Button>
      }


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