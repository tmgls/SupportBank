import * as fs from 'fs';
import * as dfns from 'date-fns';
import * as rs from 'readline-sync';
import { tr } from 'date-fns/locale';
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
        if (accounts.length !== 0) {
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
//Evaluate all balances
function evaluateBalances() {
    if (transactions.length > 0) {
        transactions.forEach((transaction) => {
            transaction.to.balance += transaction.ammount;
            transaction.from.balance -= transaction.ammount;
        });
    }
}
//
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
parseTransactions("Transactions2014.csv");
listAll();
//user state machine
console.log("Welcome to support bank");
let quit = false;
const listAllCommand = "List All";
const listAccountCommand = "List [Account]";
while (!quit) {
    console.log(`\nPlease enter either ${listAllCommand} to list all accounts and balances or ${listAccountCommand} to list all the transactions for [Account]`);
    var userInput = rs.question(`Enter here:`).toUpperCase();
    switch (userInput) {
        case "LIST ALL":
            listAll();
            break;
        case "QUIT":
            quit = true;
            break;
    }
}
//# sourceMappingURL=index.js.map