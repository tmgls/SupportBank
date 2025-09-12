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