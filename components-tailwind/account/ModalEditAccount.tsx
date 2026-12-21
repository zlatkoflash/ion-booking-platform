"use client";

import { setShowModalEdit } from "@/redux/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "../icons";
import { Button, Input } from "../shared";
import { ECurrency } from "@/utils/interface-database";
import { UpdateUserDetails } from "@/utils/user";
import { setSelectedRate } from "@/redux/controls/controlsSlice";
import { setCookieVar } from "@/utils/cookies";
// import { SaveUserDetails } from "@/utils/user";

export default function ModalEditAccount() {

  const modalEdit = useAppSelector(state => state.auth.modalEdit);
  const dispatch = useAppDispatch();
  const panelRef = useRef(null);

  return (
    <>


      <div id="modal-auth" aria-hidden={!modalEdit.show} style={{
        position: 'fixed', inset: 0, zIndex: 80, pointerEvents: modalEdit.show ? 'auto' : 'none',
      }}>
        <div onClick={() => {
          // modalEdit.show = false;
          dispatch(setShowModalEdit({
            show: false
          }));
        }} style={{
          position: 'absolute', inset: 0, background: 'rgba(10,37,71,.45)',
          opacity: modalEdit.show ? 1 : 0, transition: 'opacity .3s', backdropFilter: modalEdit.show ? 'blur(3px)' : 'none',
        }} />
        <div className="wit-sheet" ref={panelRef} style={{
          position: 'absolute', left: 0, right: 0, bottom: modalEdit.show ? '50%' : "0px",
          // maxHeight: '88%', 
          maxHeight: '100%',
          display: 'flex', flexDirection: 'column', background: 'var(--color-surface)',
          borderRadius: '24px',
          boxShadow: 'var(--shadow-xl)',
          transform: modalEdit.show ? 'translateY(50%)' : 'translateY(110%)', transition: 'transform .34s cubic-bezier(.22,1,.36,1)',
        }}>

          {modalEdit.contentType === "profile" && <ProfileEditContent />}

        </div>

      </div>

    </>
  )
}



const selStyle = { width: '100%', height: 48, borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', padding: '0 12px', fontSize: 15, color: 'var(--wit-navy-800)', fontFamily: 'inherit' };


function ProfileEditContent() {

  const modalEdit = useAppSelector(state => state.auth.modalEdit);
  const dispatch = useAppDispatch();
  const controlsRate = useAppSelector(state => state.controls.rate);
  const userDB = useAppSelector(state => state.auth.userDB);
  // controlsRate.selectedRate
  // console.log("controlsRate.selectedRate::::", controlsRate.selectedRate);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [currency, setCurrency] = useState<ECurrency | null>(null);
  // const [userDBState, setUserDBState] = useState(userDB);
  useEffect(() => {
    if (userDB) {
      setFirstName(userDB.first_name || "");
      setLastName(userDB.last_name || "");
      setPhone(userDB.phone || "");
      setCurrency(userDB.currency || null);
      // setUserDBState(userDB);
    }
  }, [userDB]);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const alowedRates: { label: string, value: ECurrency }[] = [
    { label: 'EUR €', value: ECurrency.EUR },
    { label: 'USD $', value: ECurrency.USD },
    { label: 'GBP £', value: ECurrency.GBP }
  ];

  const SaveTheUserDetails = async () => {
    dispatch(setShowModalEdit({
      savingDetails: true
    }));


    const details = await UpdateUserDetails({
      first_name: firstName,
      last_name: lastName,
      phone: phone,
      currency: currency || ECurrency.EUR
    });


    if (details.ok) {

      setErrorMessage(null);
      setSuccessMessage("User details saved successfully.");

      if (currency) {
        dispatch(setSelectedRate(currency));


        /*if (typeof window !== "undefined") {
          localStorage.setItem("currency", currency);
        }

        setCookieVar("currency", currency);*/
        setCurrency(currency);
      }

    }
    else {
      // setErrorMessage(details.message);
      setErrorMessage("Failed to save user details.");
    }

    dispatch(setShowModalEdit({
      savingDetails: false
    }));


  }

  return <>
    <div style={{ flex: 'none', padding: '12px 20px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: 'var(--wit-navy-800)', margin: 0 }}>
          Edit Profile
        </h3>
        <IconButton icon="x" label="Close" size="sm" variant="ghost" onClick={() => {
          dispatch(setShowModalEdit({
            show: false
          }));
        }} />
      </div>
    </div>


    <div onKeyDown={e => { }} style={{ overflowY: 'auto', overflowX: 'hidden', padding: '0 20px 8px', scrollbarWidth: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>

      <form style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 8 }}>

        <Input
          label={"First Name"}
          icon="user"
          value={firstName}
          placeholder="Enter your first name" onChange={(e: any) => {
            setFirstName(e.target.value);
          }} />

        <Input
          label={"Last Name"}
          icon="user"
          value={lastName}
          placeholder="Enter your last name" onChange={(e: any) => {
            setLastName(e.target.value);
          }} />

        <Input
          label={"Phone"}
          icon="phone"
          value={phone}
          placeholder="Enter your phone number" onChange={(e: any) => {
            setPhone(e.target.value);
          }} />


        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--wit-navy-800)', marginBottom: 6 }}>Currency</div>
          <select style={selStyle} defaultValue={currency || ""} onChange={(e: any) => {
            // setVolume(e.target.value)
            setCurrency(e.target.value);
          }}>
            {
              alowedRates.map(rate => (
                <option key={rate.value} value={rate.value}>{rate.label}</option>
              ))
            }
          </select>
        </div>


      </form>
    </div>



    <div style={{ flex: 'none', padding: '10px 20px calc(20px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--color-border)' }}>

      <Button variant="accent" size="lg" fullWidth rightIcon="arrow-right" type="submit" loading={modalEdit.savingDetails} onClick={() => {
        // TryToLoginLocal() 
        SaveTheUserDetails();
      }}>
        Update Profile
      </Button>

      {
        errorMessage !== "" && <p className="text-center text-red-600" style={{ fontSize: 11.5, lineHeight: 1.5, margin: 0, marginTop: 8 }}>{errorMessage}</p>
      }
      {
        successMessage !== null && <p className="text-center text-green-600" style={{ fontSize: 11.5, lineHeight: 1.5, margin: 0, marginTop: 8 }}>{successMessage}</p>
      }

      {/*<p className="text-center" style={{ fontSize: 11.5, lineHeight: 1.5, color: 'var(--color-text-subtle)', margin: 0, marginTop: 8 }}>{tCommon("dont_have_an_account")}? <a onClick={(e) => {
        // window.WIT_NAV && window.WIT_NAV('legal', { doc: 'privacy' })
        e.preventDefault();
        dispatch(setShowModalAuth({
          show: true,
          contentType: "signup"
        }));
      }} style={{ color: 'var(--wit-navy-600)', textDecoration: 'underline', cursor: 'pointer' }}>{tCommon("sign_up")}</a>.</p>*/}


    </div>

  </>
}