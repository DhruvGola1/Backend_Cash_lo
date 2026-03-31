"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { Label } from "@radix-ui/react-label";
import {
  Select,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SelectContent } from "@radix-ui/react-select";
import { Delete, Edit, Pencil, ShowerHead, Trash, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface PhoneModel {
  id: number;
  brand: string;
  model: string;
}

export default function PhoneModelsPage() {
  const [models, setModels] = useState<PhoneModel[]>([
    { id: 1, brand: "Apple", model: "iPhone 15 Pro Max" },
    { id: 2, brand: "Apple", model: "iPhone 15 Pro" },
    { id: 3, brand: "Apple", model: "iPhone 14" },
    { id: 4, brand: "Samsung", model: "Galaxy S24 Ultra" },
  ]);
  const [isEdit, setIsEdit] = useState(false);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [showBrandData, setShowBrandData] = useState<any>([]);
  const [showDropdownBrand, setShowDropdownBrand] = useState<any>([]);
  const [formData, setFormData] = useState({
    brandcd: "",
    model: "",
  });
  useEffect(() => {
    // fetchFormData();
    fetchAllBrandData();
  }, []);

  ///////// FetchDynamic Dropdowns /////////

  const fetchFormData = async () => {
    try {
      const response = await api(`${BaseUrl}/admin/phone/getbrand`);
      const data = response.data;
      setShowDropdownBrand(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAdd = async () => {
    if (!formData.brandcd) {
      toast.error("Select Brand Name");
      return;
    }
    if (!formData.model) {
      toast.error("Enter Model Name");
      return;
    }

    try {
      const payload = {
        brandcd: formData.brandcd,
        model: formData.model,
      };
      if (formData.id) {
        await api.put(`${BaseUrl}/admin/model/${formData.id}`, payload);
        toast.success("Model Updated SuccessFull");
      } else {
        await api.post(`${BaseUrl}/admin/model`, payload);
        toast.success("Model Added SuccessFull");
      }
      fetchAllBrandData();
      setOpen(false);
      setFormData({
        id: "",
        brandcd: "",
        model: "",
      });
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAllBrandData = async () => {
    try {
      const response = await api(`${BaseUrl}/admin/allModels`);
      const data = response.data;
      setShowBrandData(data);
    } catch (error) {
      console.log(error);
    }
  };
  const handleEditModel = async (id: any) => {
    try {
      const response = await api.get(`${BaseUrl}/admin/model/${id}`);
      const data = response.data;
      await fetchFormData();
      setFormData({
        id: data._id,
        brandcd: data.brandcd,
        model: data.model,
      });
      setOpen(true);
      setIsEdit(true);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteBrandData = async (id: any) => {
    try {
      const response = await api.delete(`${BaseUrl}/admin/model/${id}`);
      if (response.data) {
        toast.success("Delete Successfully");
      }
      fetchAllBrandData();
    } catch (error) {
      console.log(error);
    }
  };

  const filteredModels = showBrandData.filter(
    (item: any) =>
      (item.brandcd || "")
        .toLowerCase()
        .includes((search || "").toLowerCase()) ||
      (item.model || "").toLowerCase().includes((search || "").toLowerCase()),
  );

  return (
    <div className="container mx-auto py-10 space-y-6">
      {/* Page Header */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Select Your Phone Model</CardTitle>
            <CardDescription>
              Manage and add phone brand models here.
            </CardDescription>
          </div>

          {/* Add Model Button + Dialog */}
          <Dialog open={open} onOpenChange={setOpen}>
            {/* <DialogTrigger> */}
            <Button
              onClick={() => {
                setOpen(true);
                fetchFormData();
                setIsEdit(false);
              }}
            >
              Add Model
            </Button>
            {/* </DialogTrigger> */}
            <DialogContent className="flex flex-col ">
              <DialogHeader>
                <DialogTitle>
                  {isEdit ? "Update Phone Model" : "Add Phone Model"}
                </DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-1 gap-2">
                {/* <Input
                  placeholder="Brand Name (e.g. Apple)"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                /> */}
                <div className="flex flex-col gap-2">
                  <Label>Brand *</Label>

                  <Select
                    value={formData.brandcd}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        brandcd: value,
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Brand" />
                    </SelectTrigger>

                    <SelectContent
                      position="popper"
                      className="w-[var(--radix-select-trigger-width)] bg-gray-50 mt-1 max-h-40"
                    >
                      {showDropdownBrand.map((value: any) => (
                        <SelectItem
                          value={value.code}
                          key={value._id}
                          // className="border gap-1"
                        >
                          {value.brand}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Enter Brand Name *</Label>
                  <Input
                    placeholder="Model Name (e.g. iPhone 15 Pro)"
                    value={formData.model}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        model: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <DialogFooter>
                <Button onClick={handleAdd}>
                  {isEdit ? "Update" : "Save"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
      </Card>

      {/* Search Input */}
      <div className="flex justify-between items-center">
        <Input
          placeholder="Search by brand or model..."
          className="max-w-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <div className="max-h-[600px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Brand</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredModels.length > 0 ? (
                  filteredModels.map((item: any) => (
                    <TableRow key={item._id}>
                      <TableCell>{item.brand}</TableCell>
                      <TableCell>{item.model}</TableCell>
                      <TableCell className="flex items-center gap-4">
                        <Pencil
                          onClick={() => handleEditModel(item._id)}
                          className="w-4 h-4 text-green-500"
                        />
                        {/* <Trash2
                          onClick={() => deleteBrandData(item._id)}
                          className="w-4 h-6 text-red-500"
                        /> */}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">
                      No models found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
