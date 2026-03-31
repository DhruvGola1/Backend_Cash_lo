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
import { Pencil, Trash2 } from "lucide-react";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { toast } from "sonner";

export default function ElectronicCategoryPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    category: "",
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      const res = await api(`${BaseUrl}/admin/categories`);
      console.log("res", res);
      setCategories(res.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  // Add or Update category
  const handleSave = async () => {
    if (!formData.category) {
      toast.error("Enter Category Name");
      return;
    }

    try {
      if (formData.id) {
        await api.put(`${BaseUrl}/admin/category/${formData.id}`, {
          category: formData.category,
        });
        toast.success("Category Updated Successfully");
      } else {
        await api.post(`${BaseUrl}/admin/category`, {
          category: formData.category,
        });
        toast.success("Category Added Successfully");
      }

      setOpen(false);
      fetchCategories();

      setFormData({
        id: "",
        category: "",
      });
    } catch (error) {
      console.log(error);
    }
  };

  // Edit category
  const handleEdit = (item: any) => {
    setFormData({
      id: item._id,
      category: item.category,
    });

    setIsEdit(true);
    setOpen(true);
  };

  // Delete category
  const deleteCategory = async (id: string) => {
    try {
      await api.delete(`${BaseUrl}/admin/category/${id}`);
      toast.success("Category Deleted");
      fetchCategories();
    } catch (error) {
      console.log(error);
    }
  };

  const filteredData = categories.filter((item) =>
    item.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="container mx-auto py-10 space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Electronic Categories</CardTitle>
            <CardDescription>
              Create and manage electronic device categories.
            </CardDescription>
          </div>

          <Button
            onClick={() => {
              setOpen(true);
              setIsEdit(false);
              setFormData({ id: "", category: "" });
            }}
          >
            Add Category
          </Button>
        </CardHeader>
      </Card>

      {/* Search */}
      <Input
        placeholder="Search category..."
        className="max-w-sm"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Table */}
      <Card className="max-w-xl">
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>{item.category}</TableCell>

                    <TableCell className="flex gap-4">
                      <Pencil
                        className="w-4 h-4 text-green-500 cursor-pointer"
                        onClick={() => handleEdit(item)}
                      />

                      {/* <Trash2
                        className="w-4 h-4 text-red-500 cursor-pointer"
                        onClick={() => deleteCategory(item._id)}
                      /> */}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} className="text-center">
                    No category found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? "Update Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>

          <Input
            placeholder="Enter Category (Phone, Tablet...)"
            value={formData.category}
            onChange={(e) =>
              setFormData({
                ...formData,
                category: e.target.value,
              })
            }
          />

          <DialogFooter>
            <Button onClick={handleSave}>{isEdit ? "Update" : "Save"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
