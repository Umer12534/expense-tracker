import mongoose from "mongoose";
import { Item } from "../models/item.model.js";
import { ApiError } from "../utils/ApiError.js";

const makeKey = (name) => name.trim().replace(/\s+/g, " ").toLowerCase();

// admin can ask for archived items too; normal users never see them
export const listItems = (user, includeArchived = false) => {
    const filter = { groupId: user.groupId };
    if (!(includeArchived && user.role === "admin")) filter.isArchived = false;
    return Item.find(filter).sort({ nameKey: 1 });
};

const useExisting = (item) => {
    if (item.isArchived) {
        throw new ApiError(409, "This item is archived. Ask the Admin to restore it");
    }
    return { item, created: false };
};

export const createItem = async (user, { name, category }) => {
    const nameKey = makeKey(name);
    const filter = { groupId: user.groupId, nameKey };

    const found = await Item.findOne(filter);
    if (found) return useExisting(found);

    try {
        const item = await Item.create({
            groupId: user.groupId, // always from the logged-in user
            name,
            nameKey,
            category,
            createdBy: user._id,
        });
        return { item, created: true };
    } catch (error) {
        // someone else added the same item at the same moment
        if (error.code === 11000) return useExisting(await Item.findOne(filter));
        throw error;
    }
};

export const updateItem = async (user, id, { name, category, isArchived }) => {
    if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid item id");

    const item = await Item.findOne({ _id: id, groupId: user.groupId });
    if (!item) throw new ApiError(404, "Item not found");

    if (name !== undefined) {
        item.name = name;
        item.nameKey = makeKey(name);
    }
    if (category !== undefined) item.category = category;
    if (isArchived !== undefined) item.isArchived = isArchived;

    try {
        await item.save();
    } catch (error) {
        if (error.code === 11000) throw new ApiError(409, "An item with this name already exists");
        throw error;
    }
    return item;
};