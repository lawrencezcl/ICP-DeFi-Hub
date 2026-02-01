/// ICRC-20 Token Standard Implementation
/// Generic token standard for ICP

import Principal "mo:base/Principal";
import Nat "mo:base/Nat";
import Nat64 "mo:base/Nat64";
import Nat8 "mo:base/Nat8";
import Int "mo:base/Int";
import Text "mo:base/Text";
import Array "mo:base/Array";
import Iter "mo:base/Iter";
import Time "mo:base/Time";
import Result "mo:base/Result";
import HashMap "mo:base/HashMap";
import Buffer "mo:base/Buffer";

// ICRC-20 Types
type Account = {
    owner : Principal;
    subaccount : ?[Nat8];
};

type Value = {
    #Nat : Nat;
    #Int : Int;
    #Text : Text;
    #Blob : [Nat8];
    #Array : [Value];
};

type TokenInfo = {
    name : Text;
    symbol : Text;
    decimals : Nat8;
    totalSupply : Nat;
    fee : Nat;
    logo : Text;
    metadata : [(Text, Value)];
};

type Allowance = {
    allowance : Nat;
    expires_at : ?Time.Time;
};

type TransferArgs = {
    to : Account;
    fee : ?Nat;
    memo : ?[Nat8];
    from_subaccount : ?[Nat8];
    amount : Nat;
    created_at_time : ?Time.Time;
};

type TransferError = {
    #BadFee : { expected_fee : Nat };
    #BadBurn : { min_burn_amount : Nat };
    #InsufficientFunds : { balance : Nat };
    #TooOld;
    #CreatedInFuture : { ledger_time : Time.Time };
    #Duplicate : { duplicate_of : Nat };
    #TemporarilyUnavailable;
    #GenericError : { error_code : Nat; message : Text };
};

actor ICRC20Token {
    stable var name : Text = "";
    stable var symbol : Text = "";
    stable var decimals : Nat8 = 8;
    stable var totalSupply : Nat = 0;
    stable var fee : Nat = 10_000; // Default fee
    stable var logo : Text = "";
    stable var nextTxId : Nat = 0;

    // Storage
    private var balances = HashMap.HashMap<Account, Nat>(10, accountEqual, accountHash);
    private var allowances = HashMap.HashMap<(Account, Account), Allowance>(10, tupleEqual, tupleHash);

    private func accountHash(a : Account) : Nat32 {
        let pHash = Principal.hash(a.owner);
        let sHash = switch (a.subaccount) {
            case (?s) {
                var hash : Nat32 = 0;
                for (b in s.vals()) {
                    hash := hash * 31 + Nat8.toNat32(b);
                };
                hash
            };
            case null { 0 };
        };
        pHash ^ sHash
    };

    private func accountEqual(a1 : Account, a2 : Account) : Bool {
        Principal.equal(a1.owner, a2.owner) and
        switch (a1.subaccount, a2.subaccount) {
            case (?s1, ?s2) { Array.equal(Nat8.equal, s1, s2) };
            case (null, null) { true };
            case _ { false };
        }
    };

    private func tupleHash(t : (Account, Account)) : Nat32 {
        accountHash(t.0) ^ accountHash(t.1)
    };

    private func tupleEqual(t1 : (Account, Account), t2 : (Account, Account)) : Bool {
        accountEqual(t1.0, t2.0) and accountEqual(t1.1, t2.1)
    };

    // ===== ICRC-20 Standard Functions =====

    /// Get token metadata
    public query func icrc1_name() : async Text {
        name
    };

    public query func icrc1_symbol() : async Text {
        symbol
    };

    public query func icrc1_decimals() : async Nat8 {
        decimals
    };

    public query func icrc1_fee() : async Nat {
        fee
    };

    public query func icrc1_metadata() : async [(Text, Value)] {
        [
            ("logo", #Text logo),
            ("name", #Text name),
            ("symbol", #Text symbol),
        ]
    };

    public query func icrc1_total_supply() : async Nat {
        totalSupply
    };

    /// Get account balance
    public query func icrc1_balance_of(account : Account) : async Nat {
        switch (balances.get(account)) {
            case (?balance) { balance };
            case null { 0 };
        }
    };

    /// Transfer tokens
    public shared(msg) func icrc1_transfer(args : TransferArgs) : async Result.Result<Nat, TransferError> {
        let fromAccount : Account = {
            owner = msg.caller;
            subaccount = args.from_subaccount;
        };

        let transferFee = switch (args.fee) {
            case (?f) { f };
            case null { fee };
        };

        if (transferFee != fee) {
            return #err(#BadFee({ expected_fee = fee }));
        };

        let fromBalance = switch (balances.get(fromAccount)) {
            case (?b) { b };
            case null { 0 };
        };

        if (fromBalance < args.amount + transferFee) {
            return #err(#InsufficientFunds({ balance = fromBalance }));
        };

        // Perform transfer
        balances.put(fromAccount, fromBalance - args.amount - transferFee);

        let toBalance = switch (balances.get(args.to)) {
            case (?b) { b };
            case null { 0 };
        };
        balances.put(args.to, toBalance + args.amount);

        let txId = nextTxId;
        nextTxId += 1;

        #ok(txId)
    };

    /// Mint tokens (admin only)
    public shared(msg) func mint(to : Account, amount : Nat) : async Result.Result<Nat, TransferError> {
        // In production, verify caller is admin
        let toBalance = switch (balances.get(to)) {
            case (?b) { b };
            case null { 0 };
        };
        balances.put(to, toBalance + amount);
        totalSupply += amount;

        let txId = nextTxId;
        nextTxId += 1;
        #ok(txId)
    };

    /// Burn tokens
    public shared(msg) func burn(amount : Nat) : async Result.Result<Nat, TransferError> {
        let account : Account = {
            owner = msg.caller;
            subaccount = null;
        };

        let balance = switch (balances.get(account)) {
            case (?b) { b };
            case null { return #err(#InsufficientFunds({ balance = 0 })) };
        };

        if (balance < amount) {
            return #err(#InsufficientFunds({ balance = balance }));
        };

        balances.put(account, balance - amount);
        totalSupply -= amount;

        let txId = nextTxId;
        nextTxId += 1;
        #ok(txId)
    };

    /// Approve spending
    public shared(msg) func icrc2_approve(spender : Account, amount : Nat, expires_at : ?Time.Time) : async Result.Result<Nat, TransferError> {
        let ownerAccount : Account = {
            owner = msg.caller;
            subaccount = null;
        };

        let allowance : Allowance = {
            allowance = amount;
            expires_at = expires_at;
        };

        allowances.put((ownerAccount, spender), allowance);

        let txId = nextTxId;
        nextTxId += 1;
        #ok(txId)
    };

    /// Get allowance
    public query func icrc2_allowance(owner : Account, spender : Account) : async Allowance {
        switch (allowances.get((owner, spender))) {
            case (?a) { a };
            case null {
                {
                    allowance = 0;
                    expires_at = null;
                }
            };
        }
    };

    /// Transfer from approved account
    public shared(msg) func icrc2_transfer_from(
        from : Account,
        to : Account,
        amount : Nat,
        fee : ?Nat
    ) : async Result.Result<Nat, TransferError> {
        let spenderAccount : Account = {
            owner = msg.caller;
            subaccount = null;
        };

        let currentAllowance = await icrc2_allowance(from, spenderAccount);

        if (currentAllowance.allowance < amount) {
            return #err(#InsufficientFunds({ balance = currentAllowance.allowance }));
        };

        // Update allowance
        allowances.put((from, spenderAccount), {
            allowance = currentAllowance.allowance - amount;
            expires_at = currentAllowance.expires_at;
        });

        // Perform transfer
        let fromBalance = switch (balances.get(from)) {
            case (?b) { b };
            case null { 0 };
        };

        let transferFee = switch (fee) {
            case (?f) { f };
            case null { self.fee };
        };

        if (fromBalance < amount + transferFee) {
            return #err(#InsufficientFunds({ balance = fromBalance }));
        };

        balances.put(from, fromBalance - amount - transferFee);

        let toBalance = switch (balances.get(to)) {
            case (?b) { b };
            case null { 0 };
        };
        balances.put(to, toBalance + amount);

        let txId = nextTxId;
        nextTxId += 1;
        #ok(txId)
    };

    // ===== Admin Functions =====

    /// Initialize token
    public shared(msg) func init(
        _name : Text,
        _symbol : Text,
        _decimals : Nat8,
        _totalSupply : Nat,
        _logo : Text,
        _fee : Nat
    ) : async () {
        name := _name;
        symbol := _symbol;
        decimals := _decimals;
        totalSupply := _totalSupply;
        logo := _logo;
        fee := _fee;

        // Mint initial supply to creator
        let creator : Account = {
            owner = msg.caller;
            subaccount = null;
        };
        balances.put(creator, _totalSupply);
    };

    /// Get token info
    public query func getTokenInfo() : async TokenInfo {
        {
            name = name;
            symbol = symbol;
            decimals = decimals;
            totalSupply = totalSupply;
            fee = fee;
            logo = logo;
            metadata = [
                ("logo", #Text logo),
                ("name", #Text name),
                ("symbol", #Text symbol),
            ];
        }
    };
};
