import React from 'react';
import BookListItemSkeleton from '../item/BookListItemSkeleton';
import styles from '../../app/book-list/page.module.css';

const BookListSkeleton = () => {
  return (
    <div>
      <p role="status">검색 결과를 불러오는 중입니다.</p>
      <ul className={styles.bookList} aria-hidden="true">
        {Array.from({ length: 10 }).map((_, index) => (
          <li key={index}>
            <BookListItemSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BookListSkeleton;
