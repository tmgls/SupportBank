import * as fs from 'fs';
import * as dfns from 'date-fns';
import * as rs from 'readline-sync';
import log4js from 'log4js';
import { tr } from 'date-fns/locale';
import { REFUSED } from 'dns';
import {parseCsvTransactions} from './parser.ts';


log4js.configure({
    appenders: {
        file: { type: 'fileSync', filename: 'logs/debug.log' }
    },
    categories: {
        default: { appenders: ['file'], level: 'debug'}
    }
});
const logger = log4js.getLogger('index.ts');
logger.level = "debug";

// transaction and account classes
export class Account {
    name: string;
    balance: number;

    constructor(name: string, balance: number) {
        this.name = name;
        this.balance = balance;
    }
}

export class Transaction {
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
logger.info("Startig up");
console.log(parseCsvTransactions("Transactions2014.csv", accounts, transactions));
console.log("Welcome to support bank");

let quit: boolean = false;
const listAllCommand = "List All";
const listAccountCommand = "List [Account]"

while(!quit){
    try{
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
                logger.info("Quit by user");
                quit = true;
                break;
            case "LIST ACCOUNT":
                listAccount(requestAccount);
        }
    }
    catch(e){
        let result = (e as Error).message;
        logger.error(String(result));
    }
}