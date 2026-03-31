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
import { Label } from "@radix-ui/react-label";
import { Check, ChevronsUpDown, Pencil, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";

interface StorageItem {
  storage: string;
  price: string;
}

interface FormData {
  id?: string;
  modelcd: string;
  storages: StorageItem[];
}

export default function StoragePage() {
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [allModels, setAllModels] = useState<any[]>([]);
  const [storageData, setStorageData] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [modelOpen, setModelOpen] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    modelcd: "",
    storages: [{ storage: "", price: "" }],
  });

  useEffect(() => {
    fetchAllStorage();
  }, []);

  const handleStorageChange = (
    index: number,
    field: keyof StorageItem,
    value: string,
  ) => {
    const updated = formData.storages.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    );
    setFormData({ ...formData, storages: updated });
  };

  const addStorageRow = () => {
    setFormData({
      ...formData,
      storages: [...formData.storages, { storage: "", price: "" }],
    });
  };

  const removeStorageRow = (index: number) => {
    if (formData.storages.length === 1) {
      toast.error("At least one storage entry is required");
      return;
    }
    const updated = formData.storages.filter((_, i) => i !== index);
    setFormData({ ...formData, storages: updated });
  };

  const resetForm = () => {
    setFormData({ modelcd: "", storages: [{ storage: "", price: "" }] });
    setIsEdit(false);
  };

  ////////////////////// FETCH MODELS //////////////////////
  const fetchAllModels = async () => {
    try {
      const res = await api.get(`${BaseUrl}/admin/allModels`);
      setAllModels(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  ////////////////////// FETCH STORAGE //////////////////////
  const fetchAllStorage = async () => {
    try {
      const res = await api.get(`${BaseUrl}/admin/getAllStorage`);
      setStorageData(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  ////////////////////// SAVE STORAGE //////////////////////
  const handleSave = async () => {
    if (!formData.modelcd) {
      toast.error("Please select a model");
      return;
    }

    const validStorages = formData.storages.filter(
      (s) => s.storage.trim() !== "" && s.price.trim() !== "",
    );

    if (validStorages.length === 0) {
      toast.error("Add at least one valid storage with price");
      return;
    }

    const payload = {
      modelcd: formData.modelcd,
      storages: validStorages,
    };

    // ✅ This sends exactly: { modelcd: "moco1", storages: [{ storage: "128GB", price: "50000" }, ...] }
    // console.log("Sending payload:", JSON.stringify(payload, null, 2));

    try {
      if (formData.id) {
        await api.put(`${BaseUrl}/admin/storage/${formData.id}`, payload);
        toast.success("Storage Updated Successfully");
      } else {
        await api.post(`${BaseUrl}/admin/storage`, payload);
        toast.success("Storage Added Successfully");
      }

      setOpen(false);
      resetForm();
      fetchAllStorage();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong",
      );
    }
  };

  ////////////////////// EDIT //////////////////////
  const handleEdit = async (id: string) => {
    try {
      const res = await api.get(`${BaseUrl}/admin/storage/${id}`);
      const data = res.data;

      await fetchAllModels();

      setFormData({
        id: data._id,
        modelcd: data.modelcd,
        storages:
          data.storages?.length > 0
            ? data.storages
            : [{ storage: "", price: "" }],
      });

      setIsEdit(true);
      setOpen(true);
    } catch (error) {
      console.log(error);
    }
  };

  ////////////////////// DELETE //////////////////////
  const handleDelete = async (id: string) => {
    try {
      await api.delete(`${BaseUrl}/admin/storage/${id}`);
      toast.success("Deleted Successfully");
      fetchAllStorage();
    } catch (error) {
      console.log(error);
    }
  };

  const filteredData = storageData.filter(
    (item: any) =>
      item.model?.toLowerCase().includes(search.toLowerCase()) ||
      item.storage?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="container mx-auto py-10 space-y-6">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Manage Phone Storage</CardTitle>
            <CardDescription>
              Add storage options for each model
            </CardDescription>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setOpen(true);
              fetchAllModels();
            }}
          >
            Add Storage
          </Button>
        </CardHeader>
      </Card>

      <Input
        placeholder="Search by model or storage..."
        className="max-w-sm"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <div className="max-h-[440px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Brand</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Storage</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center text-muted-foreground"
                    >
                      No storage data found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.map((item: any) => (
                    <TableRow key={item.rowId}>
                      <TableCell>{item.brand}</TableCell>
                      <TableCell>{item.model}</TableCell>
                      <TableCell>{item.storage}</TableCell>
                      <TableCell>{item.price}</TableCell>
                      <TableCell className="flex gap-3">
                        <Pencil
                          onClick={() => handleEdit(item._id)}
                          className="w-4 h-4 text-green-500 cursor-pointer"
                        />
                        {/* <Trash2
                          onClick={() => handleDelete(item._id)}
                          className="w-4 h-4 text-red-500 cursor-pointer"
                        /> */}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog
        open={open}
        onOpenChange={(val) => {
          setOpen(val);
          if (!val) resetForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? "Update Storage" : "Add Storage"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Model Selector */}
            <div className="flex flex-col gap-2">
              <Label>Select Model *</Label>
              <Popover open={modelOpen} onOpenChange={setModelOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {formData.modelcd
                      ? (allModels.find((m) => m.modelcd === formData.modelcd)
                          ?.model ?? "Select Model")
                      : "Select Model"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-[var(--radix-popover-trigger-width)] p-0 bg-white"
                >
                  <Command className="w-full">
                    <CommandInput
                      placeholder="Search model..."
                      className="h-10"
                    />
                    <CommandEmpty>No model found.</CommandEmpty>
                    <CommandGroup className="max-h-[320px] overflow-y-auto">
                      {allModels.map((model) => (
                        <CommandItem
                          key={model._id}
                          value={model.model}
                          onSelect={() => {
                            setFormData({
                              ...formData,
                              modelcd: model.modelcd,
                            });
                            setModelOpen(false);
                          }}
                          className="cursor-pointer"
                        >
                          {model.model}
                          {formData.modelcd === model.modelcd && (
                            <Check className="ml-auto h-4 w-4" />
                          )}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            {/* Storage & Price Rows */}
            <div className="flex flex-col gap-3">
              <Label>Storage & Price</Label>
              {formData.storages.map((item, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input
                    placeholder="Storage (e.g. 128GB)"
                    value={item.storage}
                    onChange={(e) =>
                      handleStorageChange(index, "storage", e.target.value)
                    }
                  />
                  <Input
                    placeholder="Price (e.g. 50000)"
                    value={item.price}
                    onChange={(e) =>
                      handleStorageChange(index, "price", e.target.value)
                    }
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => removeStorageRow(index)}
                    disabled={formData.storages.length === 1}
                  >
                    Remove
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addStorageRow}>
                + Add Storage
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSave}>{isEdit ? "Update" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
