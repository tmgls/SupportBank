// need classes for accounts and transactions
//list all methods - something tracking both
import * as fs from 'fs';
import * as dfns from 'date-fns';
// transaction and account classes, think we'll need a dictionary of both to avoid coupling? or no transactions on accounts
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
let accountNames = new Set(); //track unique names in upper case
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
    console.log(transactionsData);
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
            console.log(`${to} ${from}`);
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
parseTransactions("Transactions2014.csv");
console.log(transactions.at(-1));
//# sourceMappingURL=index.js.map