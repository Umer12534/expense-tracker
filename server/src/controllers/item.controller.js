import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as itemService from "../services/item.service.js";

export const listItems = asyncHandler(async (req, res) => {
    const includeArchived = req.query.includeArchived === "true";
    const items = await itemService.listItems(req.user, includeArchived);
    res.status(200).json(new ApiResponse(200, { items }));
});

export const createItem = asyncHandler(async (req, res) => {
    const { item, created } = await itemService.createItem(req.user, req.body);
    const status = created ? 201 : 200;
    res
        .status(status)
        .json(new ApiResponse(status, { item }, created ? "Item added" : "Item already exists"));
});

export const updateItem = asyncHandler(async (req, res) => {
    const item = await itemService.updateItem(req.user, req.params.id, req.body);
    res.status(200).json(new ApiResponse(200, { item }, "Item updated"));
});