import * as fs from 'fs';
import * as dfns from 'date-fns';
import * as rs from 'readline-sync';
import { tr } from 'date-fns/locale';
import { REFUSED } from 'dns';

// transaction and account classes
class Account {
    name: string;
    balance: number;

    constructor(name: string, balance: number) {
        this.name = name;
        this.balance = balance;
    }
}

class Transaction {
    date: Date;
    to: Account;
    from: Account;
    ammount: number;
    narrative: string;

    constructor(date: Date, from: Account, to: Account, narrative: string, ammount: number) {
        this.date = date;
        this.ammount = ammount;
        this.from = from;
        this.to = to;
        this.narrative = narrative;
    }
}

let transactions: Transaction[] = [];
let accounts: Account[] = [];

function findAccount(name: string): Account | null {
    if (accounts.length > 0) {
        accounts.forEach((account: Account) => {
            if (name.toUpperCase() === account.name.toUpperCase()) {
                return account;
            }
        })
    }

    return null;
}

//parse csv
function parseTransactions(filename: string) {
    const transactionsData = fs.readFileSync(filename, 'utf-8').split('\n');

    transactionsData.slice(1, transactionsData.length).forEach((line: string) => {        //slice to avoid top
        const data: string[] = line.split(',');

        const date: Date = dfns.parse(data[0]!, "dd/MM/yyyy", new Date());
        const from: string = data[1]!;
        const to: string = data[2]!;
        const narrative: string = data[3]!;
        const ammount: number = Number(data[4]);

        let fromAccount: Account | undefined;
        let toAccount: Account | undefined;

        if(accounts.length > 0){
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

        transactions.push(new Transaction(date, fromAccount, toAccount, narrative, ammount))
    });
}


//Account functions

function evaluateBalances() {
    if (transactions.length > 0){
        transactions.forEach((transaction: Transaction) => {
            transaction.to.balance += transaction.ammount;
            transaction.from.balance -= transaction.ammount;
        })
    }
}

function listAll() {
    if (accounts.length > 0){
        evaluateBalances();
        console.log("Account    : Balance")
        accounts.forEach((account: Account) => {
            if (account.balance < 0){               //justifies msd
                console.log(`${account.name.padEnd(11)} ${account.balance.toFixed(2)}`)   
            }
            else{

                console.log(`${account.name.padEnd(11)}  ${account.balance.toFixed(2)}`)
            }
        })
    }
}

function listAccount(name: string){
    if (accounts.length > 0){
        const account = accounts.find(account => account.name.toUpperCase() === name.toUpperCase());

        if(account){
            transactions.forEach((transaction: Transaction) => {
                if (transaction.to.name.toUpperCase() === account.name.toUpperCase()){
                    console.log(`To  : ${account.name}`.padEnd(17) + `From: ${transaction.from.name}`.padEnd(17) +` :${transaction.date.toDateString()}` + ` : £${transaction.ammount}`.padEnd(10) + ` :${transaction.narrative}`);
                }
                if (transaction.from.name.toUpperCase() === account.name.toUpperCase()){
                    console.log(`From: ${account.name}`.padEnd(17) + `To  : ${transaction.to.name}`.padEnd(17) + ` :${transaction.date.toDateString()}` + ` : £${transaction.ammount}`.padEnd(10) + ` :${transaction.narrative}`);
                }
            })
        }
        else{
            console.log("Account not found");
        }
    }
    else{
        console.log("support bank found no accounts")
    }

}

//main
parseTransactions("Transactions2014.csv");
console.log("Welcome to support bank");

let quit: boolean = false;
const listAllCommand = "List All";
const listAccountCommand = "List [Account]"

while(!quit){
    console.log(`\nPlease enter either ${listAllCommand} to list all accounts and balances or ${listAccountCommand} to list all the transactions for [Account]`);
    var userInput = rs.question(`Enter here:`).toUpperCase();
    let requestAccount = "";

    if(userInput.trim().toUpperCase().startsWith("LIST ") && userInput.trim().toUpperCase().split("LIST ")[1] !== "ALL"){
        requestAccount = String(userInput.trim().toUpperCase().split("LIST ")[1]);
        userInput = "LIST ACCOUNT";
        console.log(requestAccount);
    }

    switch (userInput){
        case "LIST ALL":
            listAll();
            break;
        case "QUIT":
            quit = true;
            break;
        case "LIST ACCOUNT":
            listAccount(requestAccount);
    }
}
