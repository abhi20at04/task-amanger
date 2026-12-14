import mongoose from "mongoose";
import crypto from "crypto";

// In-memory fallback when MongoDB is unreachable, so the API still works.
// Fallback data is ephemeral and resets on restart.
export function withMemoryFallback(MongooseModel) {
  const store = [];
  const matches = (doc, query) => Object.entries(query).every(([k, v]) => String(doc[k]) === String(v));
  class MemoryDoc {
    constructor(data) { Object.assign(this, data); this._id = crypto.randomUUID(); this.createdAt = new Date(); }
    async save() { if (typeof this.beforeSave === "function") await this.beforeSave(); if (!store.includes(this)) store.push(this); return this; }
  }
  function Model(data) { return mongoose.connection.readyState === 1 ? new MongooseModel(data) : new MemoryDoc(data); }
  Model.find = async (query = {}) => mongoose.connection.readyState === 1 ? MongooseModel.find(query) : store.filter((d) => matches(d, query));
  Model.findOne = async (query = {}) => mongoose.connection.readyState === 1 ? MongooseModel.findOne(query) : (store.find((d) => matches(d, query)) || null);
  Model.deleteOne = async (query = {}) => {
    if (mongoose.connection.readyState === 1) return MongooseModel.deleteOne(query);
    const i = store.findIndex((d) => matches(d, query));
    if (i >= 0) store.splice(i, 1);
    return { deletedCount: i >= 0 ? 1 : 0 };
  };
  return { Model, MemoryDoc };
}
