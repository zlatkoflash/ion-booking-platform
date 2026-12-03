"use client";

import { Button } from "@/components-tailwind/shared"
import { getApiData } from "@/utils/api"

export default function ActionsCronJobs(){
  return <>
  <BtnCheckHealth />
  </>
}


function BtnCheckHealth(){

  const action = async()=>{
    const details = await getApiData(`/cron-jobs/health`, "POST", {}, "not-authorize", "application/json");
    console.log("details: ", details);
  }

  return <>
  <Button variant="primary" onClick={() => {
    // TODO: Implement check health action
    console.log("Check Health clicked");
    action()
  }}>
    Check Health
  </Button>
  </>
}