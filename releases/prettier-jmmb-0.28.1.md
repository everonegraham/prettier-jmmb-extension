# Prettier JMMB 0.28.1

A cleaner look for JMMB Moneyline, with a privacy mode. Styles only: no script
runs inside the bank's pages and nothing reads them.

Package: `prettier-jmmb-0.28.1.zip`
SHA-256: `6b45c69b2e2a36a3eb1040cca69f23aa49d51d503bd18a38c6aceee537cee7ce`

## Install

1. Unzip `prettier-jmmb-0.28.1.zip` into a folder you will keep.
2. Open `chrome://extensions` and turn on Developer mode.
3. Choose "Load unpacked" and pick that folder.

To update an existing install, replace the folder's contents and press the
reload button on the extension's card.

## What this version covers

Signed-out pages
- Login
- Session Timeout

Home and accounts
- Portfolio Summary
- Account Information
- Account Details and Transaction History, including the Account Summary popover
- Statements
- Online Request History
- Rates & Service Fees

Transactions
- New Transaction
- Express cheque request
- Scheduled Transactions
- Payee Listing and Payee Information

Other services
- Equity Orders and Fills
- Stock Market Summary
- Purchase and Sell Equity Stocks
- Equity Portfolio Report
- Pension, and the Retirement Planning Projector

Profile, messages and help
- Account Preferences
- Change User Name, Password, PIN and Security Questions
- My Messages, Contact Information
- Help pages, What's New and the Guided Tour

Privacy mode
- Hides account numbers, balances, amounts and who money is sent to. Toggle it
  from the extension's popup or with Alt+Shift+P.
- It never hides the payee, amount or confirmation step of a payment or order
  form, and nothing on the login page.

## Most recent additions

- The extension now has its own icon, in the toolbar and on the extensions page (new in 0.28.1; nothing else changed from 0.28.0).
- Login and Session Timeout pages.
- Pension and the Retirement Planning Projector.
- Account Preferences reworked: narrower column, section names in a left rail.
- Transaction History: Account Summary sits beside Advanced Search Options, and
  its popover is restyled and now covered by privacy mode.

## Known gaps

- Still on the bank's styling: Personal Reminders, the payee Edit and Create
  screens, the review step after Continue on New Transaction, the stock chart
  dialog, forgotten-password and first-time-setup screens, and the pension
  pages for an account that has a pension.
- Built from saved copies of pages, not confirmed on the live site: the
  projector's results after Calculate, the Account Summary popover, the payee
  alias table, and the login page's error messages.
