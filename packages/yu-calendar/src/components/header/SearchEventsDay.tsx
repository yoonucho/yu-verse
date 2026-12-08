"use client";
import { usePathname, useRouter } from "next/navigation";
import { formatISO } from "date-fns";
import DatePickerBar from "@/components/header/DatePickerBar";
import useSetDateStore from "@/stores/useSetDateStore";

type SearchEventDayProps = {
	isClose?: boolean;
};

const SearchEventDay: React.FC<SearchEventDayProps> = ({ isClose }) => {
	const { startDate, endDate, setStartDate, setEndDate } = useSetDateStore();
	const router = useRouter();
	const pathname = usePathname();

	if (isClose) {
		return null;
	}

	const handleDaySearch = () => {
		if (!startDate || !endDate) {
			alert("날짜를 선택하세요!");
			return;
		}

		const startFormatDate = formatISO(startDate, { representation: "date" });
		const endFormatDate = formatISO(endDate, { representation: "date" });
		if (startFormatDate && endFormatDate) {
			const resultPath = `/result-info?startDate=${startFormatDate}&endDate=${endFormatDate}`;
			if (pathname === "/result-info") {
				router.replace(resultPath);
			} else {
				router.push(resultPath);
			}
			// console.log("startDate:", startFormatDate, "endDate:", endFormatDate, typeof startFormatDate, typeof endFormatDate);
		} else {
			alert("날짜를 선택하세요!");
		}
	};

	return <DatePickerBar startDate={startDate} endDate={endDate} setStartDate={setStartDate} setEndDate={setEndDate} onSearch={handleDaySearch} onReset={() => pathname === "/result-info" && router.replace("/")} />;
};

export default SearchEventDay;
