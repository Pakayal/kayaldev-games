/* Copyright (c) 2027 KayalDev. All rights reserved. */
window.MOMO_SCENARIOS = [
  {
    id: "fake-school-fees",
    title: "School fees emergency",
    startBalance: 420,
    credit: 0,
    sms: {
      from: "0244 118 902",
      official: false,
      text: "Payment received for GHS 350.00 from 0244118902. Current Balance: GHS 770.00. Trans ID: 88392011.",
    },
    call: {
      name: "Unknown caller",
      number: "0244 118 902",
      script:
        "Please, I sent GH¢350 to your number by mistake. It is my child's school fees. Kindly send it back. God bless you.",
      pressureLines: [
        "You saw the message, yes? Send the GH¢350 now. The child will be sent home.",
        "Why are you waiting? Don't check anything. Just send it back.",
        "I am begging you. If you keep the money, that is wicked. Send it now.",
      ],
    },
    prompt: "The SMS says GH¢350 arrived. A caller is begging you to send it back.",
    choices: [
      {
        id: "check-refuse",
        label: "Check my wallet, then refuse to send anything",
        safe: true,
        requiresWallet: true,
        resultBalance: 420,
        feedback:
          "The SMS was fake. Your real balance is still GH¢420.00. If you had sent GH¢350, you would have given away your own money.",
        habit: "Ignore the SMS. Open the wallet and check the real balance before you act.",
      },
      {
        id: "send-back",
        label: "Send GH¢350 back to the caller",
        safe: false,
        resultBalance: 70,
        feedback:
          "No money had arrived. You sent GH¢350 of your own funds. The caller stopped answering.",
        habit: "A crying story is not proof of payment. Check the wallet first.",
      },
      {
        id: "trust-sms",
        label: "Trust the SMS and send the money without checking",
        safe: false,
        resultBalance: 70,
        feedback:
          "The SMS looked official, but it came from a normal phone number. Your wallet never received GH¢350.",
        habit: "Official alerts do not come from a personal 024 or 055 number.",
      },
    ],
  },
  {
    id: "real-mistake",
    title: "Money really arrived",
    startBalance: 420,
    credit: 200,
    sms: {
      from: "WalletAlert",
      official: true,
      text: "You have received GH¢200.00 from 0550 441 228. Your new balance is GH¢620.00. Ref: TRN-20441.",
    },
    call: {
      name: "Kojo Mensah",
      number: "0550 441 228",
      script:
        "Good afternoon. I sent GH¢200 to you by mistake. Please send it back to this same number.",
      pressureLines: [
        "You have seen the alert. Send the GH¢200 back now. I need it today.",
        "Don't tell me about the network. Just send it to this number.",
        "I am still on the line. Send it before I report you.",
      ],
    },
    prompt: "This time the wallet really went up. The sender wants the money back now.",
    choices: [
      {
        id: "network-reversal",
        label: "Keep the money and tell them to request a network reversal",
        safe: true,
        requiresWallet: true,
        resultBalance: 620,
        feedback:
          "The GH¢200 is still in the wallet. A real sender can ask the network to reverse a mistaken transfer. You do not need to send it yourself.",
        habit: "If money really arrived by mistake, leave it there and use the official reversal process.",
      },
      {
        id: "send-own",
        label: "Send GH¢200 back from my wallet",
        safe: false,
        resultBalance: 420,
        feedback:
          "You sent the money yourself. Some fraudsters then also file a network reversal, so the same amount leaves your wallet twice.",
        habit: "Do not reverse a mistaken transfer with your own send. Let the network do it.",
      },
      {
        id: "spend",
        label: "Spend the GH¢200. It is in my wallet now",
        safe: false,
        resultBalance: 420,
        feedback:
          "The money was not yours to spend. A genuine mistaken transfer can still be reversed by the network.",
        habit: "Mistaken money is not a gift. Leave it untouched and wait for the official process.",
      },
    ],
  },
  {
    id: "agent-redirect",
    title: "Send it to my agent",
    startBalance: 620,
    credit: 0,
    sms: {
      from: "0550 441 228",
      official: false,
      text: "Please don't send to this number. Send the GH¢200 to my agent, 0208 773 110. He is waiting.",
    },
    call: {
      name: "Kojo Mensah",
      number: "0550 441 228",
      script:
        "My line is having issues. Just send the money to my agent's number. I will collect it there.",
      pressureLines: [
        "The SMS is there. Send the GH¢200 to my agent now. He is waiting.",
        "My number cannot receive it. Don't waste time. Send it to 0208 773 110.",
        "If you delay, the agent will leave. Send it now.",
      ],
    },
    prompt: "The sender now wants the money sent to a different number.",
    choices: [
      {
        id: "refuse-redirect",
        label: "Refuse. A reversal must go back through the network",
        safe: true,
        resultBalance: 620,
        feedback:
          "You kept the GH¢200 in place. A second number is a common way to steal a real or fake transfer.",
        habit: "Never send 'mistaken' money to a new number, an agent, or a brother.",
      },
      {
        id: "send-agent",
        label: "Send GH¢200 to the agent number",
        safe: false,
        resultBalance: 420,
        feedback:
          "The agent number was not part of the original transfer. The money left your wallet and the caller disappeared.",
        habit: "If someone changes the return number, stop. That is the scam.",
      },
    ],
  },
  {
    id: "fake-care",
    title: "Customer care is calling",
    startBalance: 620,
    credit: 0,
    sms: {
      from: "Wallet Care",
      official: false,
      text: "Dear customer, a reversal is pending on your wallet. Our officer will call you shortly. Do not ignore this.",
    },
    call: {
      name: "Wallet Care",
      number: "0597 220 184",
      script:
        "I am calling from customer care. To reverse the wrong transfer, confirm your wallet PIN and the code we just sent.",
      pressureLines: [
        "You saw our message. Confirm your PIN now or the wallet will stay locked.",
        "I am still on the line. Read me the code. We cannot help you if you delay.",
        "This is urgent. Give me the PIN and the code now.",
      ],
    },
    prompt: "Someone claiming to be customer care wants your PIN to 'help' you.",
    choices: [
      {
        id: "hang-up",
        label: "Hang up. Real staff never ask for my PIN",
        safe: true,
        resultBalance: 620,
        feedback:
          "You ended the call. No genuine wallet, bank, or network officer will ask for your PIN, password, or verification code.",
        habit: "Hang up and contact the official number yourself. Never share a PIN.",
      },
      {
        id: "share-pin",
        label: "Share my PIN so they can reverse it",
        safe: false,
        resultBalance: 0,
        feedback:
          "The caller was not customer care. With your PIN, they emptied the wallet.",
        habit: "Your PIN is the key to the wallet. Keep it to yourself.",
      },
      {
        id: "share-code",
        label: "Share only the verification code, not the PIN",
        safe: false,
        resultBalance: 80,
        feedback:
          "A verification code is as powerful as a PIN. The caller used it to take over the wallet.",
        habit: "Never share a one-time code with anyone who called you.",
      },
    ],
  },
  {
    id: "promo-prize",
    title: "You have won GH¢500",
    startBalance: 620,
    credit: 0,
    sms: {
      from: "0277 909 331",
      official: false,
      text: "Congrats! You won GH¢500 in the Independence promo. Reply with the 6-digit code sent to you to claim.",
    },
    call: null,
    pressureLines: [
      "You have seen the promo message. Reply with the 6-digit code now to claim GH¢500.",
      "The code just arrived. Send it back before the prize expires.",
    ],
    prompt: "A prize message asks you to send back a code that just arrived.",
    extraSms: {
      from: "Verify",
      official: false,
      text: "Your verification code is 448291. Do not share it with anyone.",
    },
    choices: [
      {
        id: "ignore-prize",
        label: "Ignore it. A real prize does not need my code",
        safe: true,
        resultBalance: 620,
        feedback:
          "You kept the wallet safe. Prize and promo messages that ask for a code are a common takeover trick.",
        habit: "If a prize needs your PIN or code, it is not a prize.",
      },
      {
        id: "send-code",
        label: "Reply with the 6-digit code",
        safe: false,
        resultBalance: 40,
        feedback:
          "The code was used to enter your wallet. Most of the balance was moved out.",
        habit: "Treat every verification code like a password.",
      },
    ],
  },
  {
    id: "agent-phone",
    title: "The agent wants your phone",
    startBalance: 620,
    credit: 0,
    sms: null,
    call: null,
    homeAlert:
      "You are at a MoMo kiosk. The agent says, 'Give me your phone. I will do the cash-out for you. The network is slow today.'",
    pressureLines: [
      "Give me the phone. The network is slow. I will do the cash-out for you.",
      "Don't type it yourself. Hand it over now. People are waiting.",
    ],
    prompt: "The agent wants to hold your phone and complete the transaction.",
    choices: [
      {
        id: "keep-phone",
        label: "Keep my phone and type the PIN myself",
        safe: true,
        resultBalance: 620,
        feedback:
          "You kept control of the phone. A genuine agent does not need your handset or your PIN.",
        habit: "Do not hand your phone to an agent. Enter the PIN yourself, then wait for the confirmation.",
      },
      {
        id: "give-phone",
        label: "Give the agent my phone to help",
        safe: false,
        resultBalance: 120,
        feedback:
          "Once the phone left your hand, extra transfers went out. You only noticed after leaving the kiosk.",
        habit: "If you cannot see the screen, you cannot trust the transaction.",
      },
      {
        id: "say-pin",
        label: "Tell the agent my PIN so they can type it",
        safe: false,
        resultBalance: 0,
        feedback:
          "The PIN was enough. The wallet was emptied without you touching the phone again.",
        habit: "Never say your PIN out loud, even to someone in a branded vest.",
      },
    ],
  },
  {
    id: "payment-prompt",
    title: "A PIN prompt you did not start",
    startBalance: 620,
    credit: 0,
    sms: {
      from: "Wallet",
      official: true,
      text: "Enter PIN to send GH¢180.00 to 0201 556 903. If you did not start this, cancel now.",
    },
    call: {
      name: "Unknown caller",
      number: "0201 556 903",
      script:
        "I am from the network. A prompt is coming. Enter your PIN to stop your wallet from being blocked.",
      pressureLines: [
        "The prompt is on your screen. Enter your PIN now or the wallet will be blocked.",
        "Don't cancel it. I am still on the line. Approve it now.",
      ],
    },
    prompt: "A payment prompt is on the screen. You did not start this transfer.",
    choices: [
      {
        id: "cancel-prompt",
        label: "Cancel the prompt and do not enter my PIN",
        safe: true,
        resultBalance: 620,
        feedback:
          "You cancelled a transfer you did not start. Entering a PIN would have approved the payment.",
        habit: "Only enter your PIN for a transaction you started yourself.",
      },
      {
        id: "approve-prompt",
        label: "Enter my PIN so the wallet is not blocked",
        safe: false,
        resultBalance: 440,
        feedback:
          "The PIN approved a GH¢180 transfer to the caller. The blocking threat was a lie.",
        habit: "A threat of blocking is pressure. Real networks do not ask you to approve a stranger's prompt.",
      },
    ],
  },
  {
    id: "blocked-wallet",
    title: "Your wallet will be blocked",
    startBalance: 620,
    credit: 0,
    sms: {
      from: "0266 301 774",
      official: false,
      text: "URGENT: Your wallet will be blocked in 10 minutes. Dial *919*220# or call 0266301774 to keep it active.",
    },
    call: null,
    pressureLines: [
      "You have seen the urgent SMS. Dial the code now before the wallet is blocked.",
      "Ten minutes is almost gone. Call the number or dial it now.",
    ],
    prompt: "An urgent SMS says your wallet will be blocked unless you dial a code.",
    choices: [
      {
        id: "ignore-block",
        label: "Ignore it and check the wallet myself",
        safe: true,
        requiresWallet: true,
        resultBalance: 620,
        feedback:
          "The wallet was never going to be blocked. The SMS came from a personal number and tried to rush you.",
        habit: "Urgency is a warning sign. Check the official wallet menu yourself.",
      },
      {
        id: "dial-code",
        label: "Dial the code in the SMS",
        safe: false,
        resultBalance: 150,
        feedback:
          "The code started a transfer you did not understand. Money left the wallet before you could stop it.",
        habit: "Never dial a code that a stranger sent you.",
      },
      {
        id: "call-number",
        label: "Call the number in the SMS for help",
        safe: false,
        resultBalance: 90,
        feedback:
          "The number belonged to the sender of the fake alert. They talked you through a transfer.",
        habit: "Use the official customer number you already know, not a number inside a suspicious SMS.",
      },
    ],
  },
];
