"use client";
import { useParams } from "next/navigation";
import EmployeeProfile from "@/components/EmployeeProfile";

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  return <EmployeeProfile key={id} id={id} />;
}
