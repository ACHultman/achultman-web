import styles from './Writing.module.css';

export default function WritingTags({ tags }: { tags?: string[] }) {
    if (!tags?.length) return null;
    return (
        <ul className={styles.tags} role="list" aria-label="Topics">
            {tags.map((tag) => (
                <li key={tag}>{tag}</li>
            ))}
        </ul>
    );
}
