const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');
const prompt = require('prompt-sync')();
const username = prompt('What is your name? ');
const Customer = require('./models/customer');
console.log(`Your name is ${username}`);
//Connect to DB
const connect = async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('connected');
}
//First Menu
const menu = () => {
    console.log(`What would you like to do?`);
    console.log(`1. Create a customer`);
    console.log(`2. View all customers`);
    console.log(`3. Update a customer`);
    console.log(`4. Delete a customer`);
    console.log(`5. Quit`);
    const choice = prompt('Number of actions to run: ');
    return choice;
}
// Creating a customer
const createCustomer = async () => {
    console.log(`Creating a customer`);
    const name = prompt(`What is the customer's name? `);
    const age = prompt(`What is the customer's age? `);

    try {
        const createdCustomer = await Customer.create({
            name: name,
            age: parseInt(age)
        });
        console.log(`Customer created: `);
        console.log(`id: ${createdCustomer._id} - Name: ${createdCustomer.name}, Age: ${createdCustomer.age}`);
    } catch (err) {
        console.error(`Customer create error:`, err.message)
    }
};

//Viewing Customers
const viewCustomers = async () => {
    console.log(`Viewing all customers`);
    const customers = await Customer.find();
    if (customers.length === 0) {
        console.log(`Nothing found.`)
    } else {
        customers.forEach(customer => {
            console.log(`id: ${customer._id} - Name: ${customer.name}, Age: ${customer.age}`);
        });
    }
};

//Updating customers
const updateCustomer = async () => {
    console.log(`Updating a customer.`);
    const customers = await Customer.find();
    if (customers.length === 0) {
        console.log(`Nothing to update.`);
        return;
    }

    customers.forEach(customer => {
        console.log(`id: ${customer._id} - Name: ${customer.name}, Age: ${customer.age}`);
    });

    const updateCustomer = prompt(`Copy and paste the ID of the customer you would like to update here:`)
    const customer = await Customer.findById(updateCustomer);
    if (!customer) {
        console.log(`Not found.`)
        return;
    }
    const updatedName = prompt(`What is the customer's new name? `);
    const updatedAge = prompt(`What is the customer's new age? `);
    customer.name = updatedName;
    customer.age = parseInt(updatedAge);
    await customer.save();
    console.log(`Customer updated.`);
}

//Deleting customers
const deleteCustomer = async () => {
    console.log(`Deleting a customer.`);
    const customers = await Customer.find();
    if (customers.length === 0) {
        console.log(`Nothing to delete.`)
        return;
    }

    customers.forEach(customer => {
        console.log(`id: ${customer._id} - Name: ${customer.name}, Age: ${customer.age}`);
    });
    const deleteCustomer = prompt(`Copy and paste the id of the customer you would like to delete here: `);
    const customer = await Customer.findById(deleteCustomer);

    if (!customer) {
        console.log(`Not found.`);
        return;
    }
    await Customer.deleteOne({ _id: customer._id });
    console.log(`Customer deleted.`);
}

//Main Loop
const main = async () => {
    console.log(`Welcome to the CRM.`);
    let active = true;
    while (active) {
        const action = menu();
        if (action === '1') {
            await createCustomer();
        } else if (action === '2') {
            await viewCustomers();
        } else if (action === '3') {
            await updateCustomer();
        } else if (action === '4') {
            await deleteCustomer();
        } else if (action === '5') {
            console.log(`Exiting the application...`);
            active = false;
        } else {
            console.log(`Invalid choice, please try again.`);
        }
    }
    mongoose.connection.close();
};

connect().then(() => {
    main();
});
//Connect starts the async operation (the connection) and returns a promise which is either resolved (connected successfully) or rejected (server down or wrong credentials)
//Then specifies what to do after the promise is fulfilled, it accepts a callback function after connection is completed then runs what's inside the function
//Callback calls the main loop in this case