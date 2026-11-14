
import type { Metadata } from "next";
import AnswerKeysList from "./AnswerKeysList";

export const metadata: Metadata = {
  title: "Answer Keys",
  description:
    "Find official answer keys for government examinations on NextRojgar.",
};

export default function AnswerKeyPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Answer Keys
        </h1>

        <p className="mt-2 text-gray-600">
          Find official answer keys for government examinations.
        </p>
      </div>

      <AnswerKeysList />
    </div>
  );
}
