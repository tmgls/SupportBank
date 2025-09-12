import * as fs from 'fs';
import * as dfns from 'date-fns';
import * as rs from 'readline-sync';
import log4js from 'log4js';
import { tr } from 'date-fns/locale';
import { REFUSED } from 'dns';
log4js.configure({
    appenders: {
        file: { type: 'fileSync', filename: 'logs/debug.log' }
    },
    categories: {
        default: { appenders: ['file'], level: 'debug' }
    }
});
const logger = log4js.getLogger('index.ts');
logger.level = "debug";
// transaction and account classes
class Account {
    name;
    balance;
    constructor(name, balance) {
        this.name = name;
        this.balance = balance;
    }
}
class Transaction {
    date;
    to;
    from;
    ammount;
    narrative;
    constructor(date, from, to, narrative, ammount) {
        this.date = date;
        this.ammount = ammount;
        this.from = from;
        this.to = to;
        this.narrative = narrative;
    }
}
let transactions = [];
let accounts = [];
function findAccount(name) {
    if (accounts.length > 0) {
        accounts.forEach((account) => {
            if (name.toUpperCase() === account.name.toUpperCase()) {
                return account;
            }
        });
    }
    return null;
}
//parse csv
function parseTransactions(filename) {
    try {
        const transactionsData = fs.readFileSync(filename, 'utf-8').split('\n');
        transactionsData.slice(1, transactionsData.length).forEach((line) => {
            const data = line.split(',');
            const date = dfns.parse(data[0], "dd/MM/yyyy", new Date());
            const from = data[1];
            const to = data[2];
            const narrative = data[3];
            const ammount = Number(data[4]);
            let fromAccount;
            let toAccount;
            if (accounts.length > 0) {
                fromAccount = accounts.find(account => account.name.toUpperCase() === from.toUpperCase());
                toAccount = accounts.find(account => account.name.toUpperCase() === to.toUpperCase());
            }
            if (!fromAccount) {
                fromAccount = new Account(from, 0);
                accounts.push(fromAccount);
            }
            if (!toAccount) {
                toAccount = new Account(to, 0);
                accounts.push(toAccount);
            }
            transactions.push(new Transaction(date, fromAccount, toAccount, narrative, ammount));
        });
    }
    catch (e) {
        let result = e.message;
        logger.error(result);
    }
}
//Account functions
function evaluateBalances() {
    if (transactions.length > 0) {
        transactions.forEach((transaction) => {
            transaction.to.balance += transaction.ammount;
            transaction.from.balance -= transaction.ammount;
        });
    }
}
function listAll() {
    if (accounts.length > 0) {
        evaluateBalances();
        console.log("Account    : Balance");
        accounts.forEach((account) => {
            if (account.balance < 0) { //justifies msd
                console.log(`${account.name.padEnd(11)} ${account.balance.toFixed(2)}`);
            }
            else {
                console.log(`${account.name.padEnd(11)}  ${account.balance.toFixed(2)}`);
            }
        });
    }
}
function listAccount(name) {
    if (accounts.length > 0) {
        const account = accounts.find(account => account.name.toUpperCase() === name.toUpperCase());
        if (account) {
            transactions.forEach((transaction) => {
                if (transaction.to.name.toUpperCase() === account.name.toUpperCase()) {
                    console.log(`To  : ${account.name}`.padEnd(17) + `From: ${transaction.from.name}`.padEnd(17) + ` :${transaction.date.toDateString()}` + ` : £${transaction.ammount}`.padEnd(10) + ` :${transaction.narrative}`);
                }
                if (transaction.from.name.toUpperCase() === account.name.toUpperCase()) {
                    console.log(`From: ${account.name}`.padEnd(17) + `To  : ${transaction.to.name}`.padEnd(17) + ` :${transaction.date.toDateString()}` + ` : £${transaction.ammount}`.padEnd(10) + ` :${transaction.narrative}`);
                }
            });
        }
        else {
            console.log("Account not found");
        }
    }
    else {
        console.log("support bank found no accounts");
    }
}
//main
logger.info("Startig up");
parseTransactions("DodgyTransactions2015.csv");
console.log("Welcome to support bank");
let quit = false;
const listAllCommand = "List All";
const listAccountCommand = "List [Account]";
while (!quit) {
    try {
        console.log(`\nPlease enter either ${listAllCommand} to list all accounts and balances or ${listAccountCommand} to list all the transactions for [Account]`);
        var userInput = rs.question(`Enter here:`).toUpperCase();
        let requestAccount = "";
        if (userInput.trim().toUpperCase().startsWith("LIST ") && userInput.trim().toUpperCase().split("LIST ")[1] !== "ALL") {
            requestAccount = String(userInput.trim().toUpperCase().split("LIST ")[1]);
            userInput = "LIST ACCOUNT";
            console.log(requestAccount);
        }
        switch (userInput) {
            case "LIST ALL":
                listAll();
                break;
            case "QUIT":
                logger.info("Quit by user");
                quit = true;
                break;
            case "LIST ACCOUNT":
                listAccount(requestAccount);
        }
    }
    catch (e) {
        let result = e.message;
        logger.error(String(result));
    }
}
//# sourceMappingURL=index.js.map