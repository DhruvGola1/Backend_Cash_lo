"use client";

import React, { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Brand {
  id: number;
  name: string;
  country: string;
  models: number;
}

const Page = () => {
  const [search, setSearch] = useState("");
  const [newBrand, setNewBrand] = useState<any>({
    _id: "",
    name: "",
    categCd: "",
  });
  const [isEdit, setIsEdit] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showBrandData, setShowBrandData] = useState<any>([]);
  const [categoryCode, setCategoryCode] = useState([]);
  useEffect(() => {
    fetchBrandData();
  }, []);

  const handleAddBrand = async () => {
    try {
      if (!newBrand.categCd) {
        toast.error("Select Category");
        return;
      }
      if (!newBrand.name) {
        toast.error("Enter Brand Name");
        return;
      }

      const payload = {
        brand: newBrand.name,
        categCd: newBrand.categCd,
      };

      if (newBrand._id) {
        console.log("put call");
        await api.put(`${BaseUrl}/admin/phone/brand/${newBrand._id}`, payload);
        toast.success("Brand Updated");
      } else {
        console.log("post call");
        await api.post(`${BaseUrl}/admin/phone/brand`, payload);
        toast.success("Brand Added");
      }
      console.log("add+update call");
      setNewBrand({ _id: "", name: "" });
      setIsEdit(false);
      setIsOpen(false);
      fetchBrandData(); // refresh list
    } catch (error) {
      console.log(error);
    }
  };

  const fetchBrandData = async () => {
    try {
      const response = await api.get(`${BaseUrl}/admin/phone/getbrand`);
      const data = response.data;
      setShowBrandData(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditBrand = async (code: any) => {
    try {
      const response = await api.get(
        `${BaseUrl}/admin/phone/brand/${code._id}`,
      );
      console.log("data", response);
      const data = response.data.data;
      showCategoryCd();
      setNewBrand({
        _id: data._id,
        name: data.brand,
        categCd: data.categCd,
      });
      setIsEdit(true);
      setIsOpen(true);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async (value: any) => {
    try {
      await api.delete(`${BaseUrl}/admin/phone/brand/${value._id}`);
      toast.success("Brand Deleted");
      fetchBrandData();
    } catch (error) {
      console.log(error);
    }
  };

  const filterData = showBrandData.filter((brand: any) =>
    brand?.brand?.toLowerCase().includes(search.toLowerCase()),
  );

  const showCategoryCd = async () => {
    try {
      const response = await api(`${BaseUrl}/admin/categories`);
      const data = response.data.data.map((code: any) => ({
        categCd: code.categCd,
        category: code.category,
      }));
      setCategoryCode(data);
      console.log("first", response);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-0 space-y-4">
      {/* Header */}
      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Phone Brand Inventory</h1>
              <p className="text-muted-foreground">
                Manage and add mobile brands
              </p>
            </div>

            {/* Add Brand Dialog */}
            <Dialog
              open={isOpen}
              onOpenChange={(open) => {
                setIsOpen(open);
                showCategoryCd();
                if (!open) {
                  setIsEdit(false);
                  setNewBrand({ _id: "", name: "" });
                }
              }}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Brand
                </Button>
              </DialogTrigger>

              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {isEdit ? "Update Brand" : "Add New Brand"}
                  </DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-2">
                  <Label>Category *</Label>

                  <Select
                    value={newBrand.categCd}
                    onValueChange={(value) =>
                      setNewBrand({
                        ...newBrand,
                        categCd: value,
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>

                    <SelectContent
                      position="popper"
                      className="w-[var(--radix-select-trigger-width)] bg-gray-50 mt-1 max-h-40"
                    >
                      {categoryCode.map((value: any) => (
                        <SelectItem
                          value={value.categCd}
                          key={value.categCd}
                          // className="border gap-1"
                        >
                          {value.category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-4">
                  <Input
                    placeholder="Brand Name"
                    value={newBrand.name}
                    onChange={(e) =>
                      setNewBrand((prev: any) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                  />
                  <Button onClick={handleAddBrand} className="w-full">
                    {isEdit ? "Update Brand" : "Save Brand"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card>
        <CardContent className="grid grid-cols-3 gap-2">
          <div className="flex items-center">
            <Input
              placeholder="Search brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search className="h-4 w-4 text-muted-foreground ml-[-30px]" />
          </div>
        </CardContent>
      </Card>
      <Card className="max-w-96">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40%]">Category</TableHead>
                <TableHead className="w-[40%]">Brand</TableHead>
                <TableHead className="text-center w-[20%]">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filterData.length > 0 ? (
                filterData.map((code: any) => (
                  <TableRow key={code._id}>
                    <TableCell className="font-medium">
                      {code.category}
                    </TableCell>
                    <TableCell className="font-medium">{code.brand}</TableCell>

                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-green-100 cursor-pointer"
                        onClick={() => handleEditBrand(code)}
                      >
                        <Pencil className="w-4 h-4 text-green-500" />
                      </Button>
                      {/* <Button
                        variant="ghost"
                        size="icon"
                        className="hover:bg-red-100 cursor-pointer"
                        onClick={() => handleDelete(code)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button> */}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={2}
                    className="text-center text-muted-foreground py-6"
                  >
                    No brands found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Page;
