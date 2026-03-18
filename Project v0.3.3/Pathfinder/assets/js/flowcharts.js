// ===== FLOWCHART DEFINITIONS =====
const flowcharts = {
  standardVerification: {
    name: "Standard Verification",
    steps: [
      {
        id: "START",
        question: "Is the end user able to provide their employee ID?",
        yesText: "End user provided their employee ID",
        noText: "Invalid employee ID / No ID provided. Sent end user to Direct Manager for verification.",
        yesNext: "A",
        noNext: "END_CHECK_SUPERVISOR"
      },
      {
        id: "A",
        question: "Does the user have a verification method registered on PingID?",
        yesText: "End user is registered on PingID",
        noText: "End user is not registered on PingID. Proceed with second verification process",
        yesNext: "B",
        noNext: { flow: "vipAccessVerification", step: 0 }
      },
      {
        id: "B",
        question: "Does the user have a phone number registered on PingID?",
        yesText: "End user does have a phone number registered on PingID. Sent verification link via text message.",
        noText: "End user does not have a phone number on PingID. Unable to send verification link. Checking end user's direct manager...",
        yesNext: "C",
        noNext: { flow: "managerVerification", step: 0 }
      },
      {
        id: "C",
        question: "Was the user able to click on the verification link?",
        yesText: "End user was able to click on the verification link successfully. Proceeded with account management.",
        noText: "Checking end user's direct manager...",
        yesNext: "END_SUCCESS",
        noNext: { flow: "managerVerification", step: 0 }
      },
      {
        id: "B_CHECK_SUPERVISOR",
        question: "Is the end user's direct manager KARLA SALVATORE?",
        yesText: "Exception approved for Karla Salvatore's team. Proceeded with second verification method",
        noText: "End user cannot receive PingID link and direct manager is not Karla Salvatore. Sent end user to Direct Manager for verification.",
        yesNext: { flow: "vipAccessVerification", step: 0 },
        noNext: "END_Manager"
      }
    ]
  },
  vipAccessVerification: {
    name: "Verification Method 2: VIP Access",
    steps: [
      {
        id: "C",
        question: "Does the end user have the VIP Access application?",
        yesText: "Requested end user to open VIP Access app and asked for their Credential ID",
        noText: "End user does not have the VIP Access application. Unable to verify user. Sent end user to direct manager for verification",
        yesNext: "D",
        noNext: "END_Manager"
      },
      {
        id: "D",
        question: "Does the credential ID provided match the credential in Symantec VIP Portal?",
        yesText: "Successfully verified with Credential ID. Proceeded with account management.",
        noText: "Unable to verify end user with credential ID. Sent end user to Direct Manager for verification",
        yesNext: "END_SUCCESS",
        noNext: "END_Manager"
      }
    ]
  },
  managerVerification: {
    name: "Verification Method 4: Manager Verification",
    steps: [
      {
        id: "F",
        question: "Is the caller's supervisor KARLA SALVATORE?",
        yesText: "Confirmed call under Karla Salvatore's team. Proceed with second verification method",
        noText: "Advised caller to request assistance from their manager",
        yesNext: { flow: "vipAccessVerification", step: 0 },
        noNext: "END_MANAGER"
      }
    ]
  }
};

//Rachell Hernandez//LAST MODIFIED//03/FEB/2026