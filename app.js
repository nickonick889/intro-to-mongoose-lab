const dotenv = require('dotenv');
const mongoose = require('mongoose');
const prompt = require('prompt-sync')({ sigint: true });
const Customer = require('./models/customer');

dotenv.config({ quiet: true });

const connect = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');
};

const displayMenu = () => {
  console.log('\nWhat would you like to do?\n');
  console.log('  1. Create a customer');
  console.log('  2. View all customers');
  console.log('  3. Update a customer');
  console.log('  4. Delete a customer');
  console.log('  5. Quit\n');
};

const listCustomers = async () => {
  const customers = await Customer.find({});

  if (customers.length === 0) {
    console.log('No customers found.');
    return customers;
  }

  customers.forEach((customer) => {
    console.log(`id: ${customer._id} -- Name: ${customer.name}, Age: ${customer.age}`);
  });

  return customers;
};

const createCustomer = async () => {
  const name = prompt('What is the customer\'s name? ');
  const age = Number(prompt('What is the customer\'s age? '));

  if (Number.isNaN(age)) {
    console.log('Age must be a number.');
    return;
  }

  await Customer.create({ name, age });
  console.log('Customer created.');
};

const updateCustomer = async () => {
  console.log('\nBelow is a list of customers:\n');
  const customers = await listCustomers();
  if (customers.length === 0) return;

  const id = prompt('\nCopy and paste the id of the customer you would like to update here: ');
  const name = prompt('What is the customer\'s new name? ');
  const age = Number(prompt('What is the customer\'s new age? '));

  if (Number.isNaN(age)) {
    console.log('Age must be a number.');
    return;
  }

  const updatedCustomer = await Customer.findByIdAndUpdate(
    id,
    { name, age },
    { new: true }
  );

  if (!updatedCustomer) {
    console.log('Customer not found.');
    return;
  }

  console.log('Customer updated.');
};

const deleteCustomer = async () => {
  console.log('\nBelow is a list of customers:\n');
  const customers = await listCustomers();
  if (customers.length === 0) return;

  const id = prompt('\nCopy and paste the id of the customer you would like to delete here: ');
  const deletedCustomer = await Customer.findByIdAndDelete(id);

  if (!deletedCustomer) {
    console.log('Customer not found.');
    return;
  }

  console.log('Customer deleted.');
};

const run = async () => {
  try {
    await connect();
    console.log('\nWelcome to the CRM');

    let shouldQuit = false;

    while (!shouldQuit) {
      displayMenu();
      const choice = prompt('Number of action to run: ');

      switch (choice) {
        case '1':
          await createCustomer();
          break;
        case '2':
          await listCustomers();
          break;
        case '3':
          await updateCustomer();
          break;
        case '4':
          await deleteCustomer();
          break;
        case '5':
          shouldQuit = true;
          console.log('Exiting...');
          break;
        default:
          console.log('Please choose a number from 1 to 5.');
      }
    }
  } catch (error) {
    console.error('Something went wrong:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit();
  }
};

run();

