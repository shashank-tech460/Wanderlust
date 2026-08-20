const mongoose = require("mongoose");
const { Schema } = mongoose;

main()
  .then((res) => {
    console.log("connection successful");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/relationDemo");
}

const orderSchema = new Schema({
  item: {
    type: String,
  },
  price: {
    type: Number,
  },
});

const customerSchema = new Schema({
  name: {
    type: String,
  },
  orders: [
    {
      type: Schema.Types.ObjectId,
      ref: "Order", //reference means objectId comes from which colllection
    },
  ],
});

// customerSchema.pre("findOneAndDelete", async () => {
//   console.log("Pre middleware");
// });

//mongoose middleware
customerSchema.post("findOneAndDelete", async (customer) => {
  if (customer.orders.length > 0) {
    let res = await Order.deleteMany({ _id: { $in: customer.orders } });
    console.log(res);
  }
});

const Order = mongoose.model("Order", orderSchema);

const Customer = mongoose.model("Customer", customerSchema);

// const findCustomer = async () => {
//   let result = await Customer.find({}).populate("orders"); //pehele sirf objectId print horahi thi (reference) par hame jab populate use karte hai to pura object replace ho jata hai id se
//   console.log(result[0]); //To print first customer
// };
// findCustomer();

const addCust = async () => {
  let newCust = new Customer({
    name: "Karan Arjun",
  });

  let newOrder = new Order({
    item: "Burger",
    price: 250,
  });

  newCust.orders.push(newOrder);
  await newOrder.save();
  await newCust.save();
  console.log("added new customer");
};

const delCust = async () => {
  let data = await Customer.findByIdAndDelete("6a5de6ad7527182206081059"); // here only customer is deleted but related order not deleted so we have to use middleware
  //findByIdAndDelete() this method automatically calls findOneAndDelete() middleware. If for this findOneAndDelete() middleware we define mongoose middleware then findByIdAndDelete() calls findOneAndDelete() and this will call to mongoose middleware.
  console.log(data);
};
delCust();
// addCust();

// const addCustomer = async () => {
//   let cust1 = new Customer({
//     name: "Rahul kumar",
//   });
//   let order1 = await Order.findOne({ item: "chips" });
//   let order2 = await Order.findOne({ item: "chocolate" });

//   cust1.orders.push(order1);
//   cust1.orders.push(order2);

//   let result = await cust1.save();
//   console.log(result);
// };
// addCustomer();

// const addOrders = async (res) => {
//   let result = await Order.insertMany([
//     { item: "Samaosa", price: 12 },
//     { item: "chips", price: 10 },
//     { item: "chocolate", price: 40 },
//   ]);
//   console.log(result);
// };
// addOrders();
